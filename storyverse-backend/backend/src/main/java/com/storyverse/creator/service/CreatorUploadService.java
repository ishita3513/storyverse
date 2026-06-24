package com.storyverse.creator.service;

import com.storyverse.catalog.domain.Episode;
import com.storyverse.catalog.domain.Series;
import com.storyverse.catalog.repo.EpisodeRepository;
import com.storyverse.catalog.repo.SeriesRepository;
import com.storyverse.common.AppExceptions.*;
import com.storyverse.common.storage.MinioService;
import com.storyverse.creator.domain.EpisodePage;
import com.storyverse.creator.dto.CreatorUploadDtos.*;
import com.storyverse.creator.repo.EpisodePageRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
public class CreatorUploadService {

    private final SeriesRepository seriesRepo;
    private final EpisodeRepository episodeRepo;
    private final EpisodePageRepository pageRepo;
    private final MinioService minio;

    public CreatorUploadService(SeriesRepository seriesRepo,
                                EpisodeRepository episodeRepo,
                                EpisodePageRepository pageRepo,
                                MinioService minio) {
        this.seriesRepo = seriesRepo;
        this.episodeRepo = episodeRepo;
        this.pageRepo = pageRepo;
        this.minio = minio;
    }

    @Transactional(readOnly = true)
    public List<SeriesWithEpisodesView> mySeries(Long creatorId) {
        return seriesRepo.findByCreatorIdOrderByCreatedAtDesc(creatorId)
                .stream()
                .map(s -> toSeriesWithEpisodes(s, false))
                .toList();
    }

    @Transactional(readOnly = true)
    public SeriesWithEpisodesView getSeriesDetail(Long seriesId, Long creatorId) {
        Series s = requireOwned(seriesId, creatorId);
        return toSeriesWithEpisodes(s, true);
    }

    @Transactional
    public SeriesWithEpisodesView createSeries(Long creatorId, SeriesCreateRequest req) {
        Series s = new Series();
        s.setCreatorId(creatorId);
        s.setTitle(req.title());
        s.setSlug(slugify(req.title()));
        s.setSynopsis(req.synopsis());
        s.setCategoryId(req.categoryId());
        s.setStatus("DRAFT");
        return toSeriesWithEpisodes(seriesRepo.save(s), false);
    }

    @Transactional
    public SeriesWithEpisodesView updateSeries(Long seriesId, Long creatorId, SeriesUpdateRequest req) {
        Series s = requireOwned(seriesId, creatorId);
        if (req.title() != null && !req.title().isBlank()) s.setTitle(req.title());
        if (req.synopsis() != null) s.setSynopsis(req.synopsis());
        if (req.categoryId() != null) s.setCategoryId(req.categoryId());
        return toSeriesWithEpisodes(seriesRepo.save(s), false);
    }

    @Transactional
    public SeriesWithEpisodesView uploadCover(Long seriesId, Long creatorId, MultipartFile file) {
        Series s = requireOwned(seriesId, creatorId);
        String key = minio.uploadFile(minio.coversBucket(), file);
        s.setCoverUrl(minio.getPublicUrl(minio.coversBucket(), key));
        return toSeriesWithEpisodes(seriesRepo.save(s), false);
    }

    @Transactional
    public SeriesWithEpisodesView publishSeries(Long seriesId, Long creatorId, String status) {
        Series s = requireOwned(seriesId, creatorId);
        if (!List.of("DRAFT", "ONGOING", "COMPLETED", "HIATUS").contains(status)) {
            throw new BadRequestException("Invalid status: " + status);
        }
        s.setStatus(status);
        return toSeriesWithEpisodes(seriesRepo.save(s), false);
    }

    @Transactional
    public EpisodeWithPagesView addEpisode(Long seriesId, Long creatorId, EpisodeCreateRequest req) {
        requireOwned(seriesId, creatorId);
        Episode e = new Episode();
        e.setSeriesId(seriesId);
        e.setTitle(req.title());
        e.setNumber(req.number());
        e.setPremium(req.premium());
        e.setCoinPrice(req.coinPrice());
        e.setStatus("DRAFT");
        return toEpisodeWithPages(episodeRepo.save(e));
    }

    @Transactional
    public List<PageView> uploadPages(Long episodeId, Long creatorId, List<MultipartFile> files) {
        Episode episode = episodeRepo.findById(episodeId)
                .orElseThrow(() -> new NotFoundException("Episode not found"));
        requireOwned(episode.getSeriesId(), creatorId);

        int startIndex = pageRepo.countByEpisodeId(episodeId);
        List<PageView> result = new ArrayList<>();
        for (int i = 0; i < files.size(); i++) {
            MultipartFile file = files.get(i);
            String key = minio.uploadFile(minio.pagesBucket(), file);
            String url = minio.getPublicUrl(minio.pagesBucket(), key);
            EpisodePage page = new EpisodePage();
            page.setEpisodeId(episodeId);
            page.setPageIndex(startIndex + i);
            page.setImageUrl(url);
            page.setMinioKey(key);
            result.add(toPageView(pageRepo.save(page)));
        }
        return result;
    }

    @Transactional
    public void deletePage(Long pageId, Long creatorId) {
        EpisodePage page = pageRepo.findById(pageId)
                .orElseThrow(() -> new NotFoundException("Page not found"));
        Episode episode = episodeRepo.findById(page.getEpisodeId())
                .orElseThrow(() -> new NotFoundException("Episode not found"));
        requireOwned(episode.getSeriesId(), creatorId);
        if (page.getMinioKey() != null) {
            minio.deleteFile(minio.pagesBucket(), page.getMinioKey());
        }
        pageRepo.delete(page);
    }

    private Series requireOwned(Long seriesId, Long creatorId) {
        Series s = seriesRepo.findById(seriesId)
                .orElseThrow(() -> new NotFoundException("Series not found"));
        if (!s.getCreatorId().equals(creatorId)) {
            throw new UnauthorizedException("You do not own this series");
        }
        return s;
    }

    private SeriesWithEpisodesView toSeriesWithEpisodes(Series s, boolean includeEpisodes) {
        long epCount = episodeRepo.countBySeriesId(s.getId());
        List<EpisodeWithPagesView> episodes = includeEpisodes
                ? episodeRepo.findBySeriesIdOrderByNumberDesc(s.getId())
                        .stream().map(this::toEpisodeWithPages).toList()
                : List.of();
        return new SeriesWithEpisodesView(s.getId(), s.getCreatorId(), s.getTitle(),
                s.getSynopsis(), s.getCoverUrl(), s.getStatus(), epCount,
                s.getCreatedAt(), episodes);
    }

    private EpisodeWithPagesView toEpisodeWithPages(Episode e) {
        List<PageView> pages = pageRepo.findByEpisodeIdOrderByPageIndexAsc(e.getId())
                .stream().map(this::toPageView).toList();
        return new EpisodeWithPagesView(e.getId(), e.getSeriesId(), e.getNumber(), e.getTitle(),
                e.getStatus(), e.isPremium(), e.getCoinPrice(), e.getCreatedAt(), pages);
    }

    private PageView toPageView(EpisodePage p) {
        return new PageView(p.getId(), p.getPageIndex(), p.getImageUrl());
    }

    private String slugify(String s) {
        String base = s.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");
        return base + "-" + Long.toHexString(System.nanoTime() & 0xfffff);
    }
}
