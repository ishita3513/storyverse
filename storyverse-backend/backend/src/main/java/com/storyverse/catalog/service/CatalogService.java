package com.storyverse.catalog.service;

import com.storyverse.catalog.domain.Episode;
import com.storyverse.catalog.domain.Series;
import com.storyverse.catalog.dto.CatalogDtos.*;
import com.storyverse.catalog.repo.EpisodeRepository;
import com.storyverse.catalog.repo.SeriesRepository;
import com.storyverse.common.AppExceptions.NotFoundException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Locale;

@Service
public class CatalogService {

    private final SeriesRepository seriesRepo;
    private final EpisodeRepository episodeRepo;

    public CatalogService(SeriesRepository seriesRepo, EpisodeRepository episodeRepo) {
        this.seriesRepo = seriesRepo;
        this.episodeRepo = episodeRepo;
    }

    @Transactional(readOnly = true)
    public List<SeriesView> list(String sort, int page, int size) {
        Sort s = switch (sort == null ? "trending" : sort) {
            case "latest" -> Sort.by(Sort.Direction.DESC, "createdAt");
            case "top" -> Sort.by(Sort.Direction.DESC, "ratingAvg");
            default -> Sort.by(Sort.Direction.DESC, "viewCount");
        };
        Page<Series> result = seriesRepo.findAll(PageRequest.of(page, size, s));
        return result.map(this::toView).getContent();
    }

    @Transactional(readOnly = true)
    public SeriesView get(Long id) {
        return toView(seriesRepo.findById(id)
                .orElseThrow(() -> new NotFoundException("Series not found")));
    }

    @Transactional(readOnly = true)
    public List<EpisodeView> episodes(Long seriesId) {
        if (!seriesRepo.existsById(seriesId)) throw new NotFoundException("Series not found");
        return episodeRepo.findBySeriesIdOrderByNumberDesc(seriesId).stream()
                .map(this::toEpisodeView).toList();
    }

    @Transactional
    public SeriesView create(Long creatorId, CreateSeriesRequest req) {
        Series s = new Series();
        s.setCreatorId(creatorId);
        s.setTitle(req.title());
        s.setSlug(slugify(req.title()));
        s.setSynopsis(req.synopsis());
        s.setCategoryId(req.categoryId());
        s.setPremium(req.premium());
        s.setStatus("ONGOING");
        return toView(seriesRepo.save(s));
    }

    @Transactional
    public EpisodeView addEpisode(Long seriesId, CreateEpisodeRequest req) {
        Series series = seriesRepo.findById(seriesId)
                .orElseThrow(() -> new NotFoundException("Series not found"));
        Episode e = new Episode();
        e.setSeriesId(series.getId());
        int next = req.number() != null ? req.number()
                : (int) episodeRepo.countBySeriesId(seriesId) + 1;
        e.setNumber(next);
        e.setTitle(req.title());
        e.setPremium(req.premium());
        e.setCoinPrice(req.coinPrice());
        e.setStatus("DRAFT");
        return toEpisodeView(episodeRepo.save(e));
    }

    @Transactional
    public EpisodeView publish(Long episodeId, String status, Instant publishAt) {
        Episode e = episodeRepo.findById(episodeId)
                .orElseThrow(() -> new NotFoundException("Episode not found"));
        e.setStatus(status);
        if ("SCHEDULED".equals(status)) e.setPublishAt(publishAt);
        if ("PUBLISHED".equals(status)) e.setPublishAt(Instant.now());
        return toEpisodeView(episodeRepo.save(e));
    }

    private String slugify(String s) {
        String base = s.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");
        return base + "-" + Long.toHexString(System.nanoTime() & 0xfffff);
    }

    private SeriesView toView(Series s) {
        long epCount = episodeRepo.countBySeriesId(s.getId());
        return new SeriesView(s.getId(), s.getCreatorId(), s.getTitle(), s.getSlug(), s.getSynopsis(),
                s.getCoverUrl(), null, s.getStatus(), s.getRatingAvg().toPlainString(),
                s.getViewCount(), s.getLikeCount(), s.isPremium(), epCount);
    }

    private EpisodeView toEpisodeView(Episode e) {
        return new EpisodeView(e.getId(), e.getSeriesId(), e.getNumber(), e.getTitle(), e.getStatus(),
                e.getPublishAt(), e.isPremium(), e.getEarlyAccessUntil(), e.getCoinPrice(), e.getViewCount());
    }
}
