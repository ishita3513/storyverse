package com.storyverse.catalog.service;

import com.storyverse.catalog.domain.Episode;
import com.storyverse.catalog.domain.Series;
import com.storyverse.catalog.dto.CatalogDtos.*;
import com.storyverse.catalog.repo.EpisodeRepository;
import com.storyverse.catalog.repo.SeriesRepository;
import com.storyverse.common.AppExceptions.NotFoundException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CatalogServiceTest {

    @Mock SeriesRepository seriesRepo;
    @Mock EpisodeRepository episodeRepo;
    @InjectMocks CatalogService service;

    // ── list ──────────────────────────────────────────────────────────────────

    @Test
    void list_returnsSeriesViewList_forTrendingSort() {
        Series s = series(1L, "Test Series");
        when(seriesRepo.findAll(any(Pageable.class))).thenReturn(new PageImpl<>(List.of(s)));
        when(episodeRepo.countBySeriesId(1L)).thenReturn(5L);

        List<SeriesView> result = service.list("trending", 0, 20);

        assertThat(result).hasSize(1);
        assertThat(result.get(0).title()).isEqualTo("Test Series");
        assertThat(result.get(0).episodeCount()).isEqualTo(5);
    }

    @Test
    void list_returnsEmpty_whenNoSeriesExist() {
        when(seriesRepo.findAll(any(Pageable.class))).thenReturn(Page.empty());

        List<SeriesView> result = service.list("latest", 0, 20);

        assertThat(result).isEmpty();
    }

    @Test
    void list_sortsByViewCount_forTrendingSort() {
        when(seriesRepo.findAll(any(Pageable.class))).thenReturn(Page.empty());

        service.list("trending", 0, 10);

        verify(seriesRepo).findAll(argThat((Pageable p) ->
                p.getSort().getOrderFor("viewCount") != null &&
                p.getSort().getOrderFor("viewCount").getDirection() == Sort.Direction.DESC));
    }

    @Test
    void list_sortsByCreatedAt_forLatestSort() {
        when(seriesRepo.findAll(any(Pageable.class))).thenReturn(Page.empty());

        service.list("latest", 0, 10);

        verify(seriesRepo).findAll(argThat((Pageable p) ->
                p.getSort().getOrderFor("createdAt") != null));
    }

    @Test
    void list_sortsByRatingAvg_forTopSort() {
        when(seriesRepo.findAll(any(Pageable.class))).thenReturn(Page.empty());

        service.list("top", 0, 10);

        verify(seriesRepo).findAll(argThat((Pageable p) ->
                p.getSort().getOrderFor("ratingAvg") != null));
    }

    // ── get ───────────────────────────────────────────────────────────────────

    @Test
    void get_returnsSeriesView_whenExists() {
        when(seriesRepo.findById(1L)).thenReturn(Optional.of(series(1L, "Epic Story")));
        when(episodeRepo.countBySeriesId(1L)).thenReturn(10L);

        SeriesView view = service.get(1L);

        assertThat(view.id()).isEqualTo(1L);
        assertThat(view.title()).isEqualTo("Epic Story");
        assertThat(view.episodeCount()).isEqualTo(10);
    }

    @Test
    void get_throwsNotFound_whenSeriesDoesNotExist() {
        when(seriesRepo.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.get(99L))
                .isInstanceOf(NotFoundException.class);
    }

    // ── episodes ──────────────────────────────────────────────────────────────

    @Test
    void episodes_returnsEpisodeViewList_forExistingSeries() {
        when(seriesRepo.existsById(1L)).thenReturn(true);
        when(episodeRepo.findBySeriesIdOrderByNumberDesc(1L))
                .thenReturn(List.of(episode(1L, 1, "Pilot"), episode(2L, 2, "Rise")));

        List<EpisodeView> eps = service.episodes(1L);

        assertThat(eps).hasSize(2);
        assertThat(eps.get(0).title()).isEqualTo("Pilot");
        assertThat(eps.get(1).number()).isEqualTo(2);
    }

    @Test
    void episodes_throwsNotFound_whenSeriesDoesNotExist() {
        when(seriesRepo.existsById(99L)).thenReturn(false);

        assertThatThrownBy(() -> service.episodes(99L))
                .isInstanceOf(NotFoundException.class);
    }

    // ── create ────────────────────────────────────────────────────────────────

    @Test
    void create_savesAndReturnsSeries() {
        when(seriesRepo.save(any())).thenAnswer(inv -> {
            Series s = inv.getArgument(0);
            s.setId(10L);
            return s;
        });
        when(episodeRepo.countBySeriesId(10L)).thenReturn(0L);

        SeriesView view = service.create(5L, new CreateSeriesRequest("New Series", "A synopsis", null, false));

        assertThat(view.title()).isEqualTo("New Series");
        assertThat(view.creatorId()).isEqualTo(5L);
        assertThat(view.status()).isEqualTo("ONGOING");
        assertThat(view.premium()).isFalse();
    }

    // ── addEpisode ────────────────────────────────────────────────────────────

    @Test
    void addEpisode_savesEpisodeWithExplicitNumber() {
        when(seriesRepo.findById(1L)).thenReturn(Optional.of(series(1L, "Series")));
        when(episodeRepo.save(any())).thenAnswer(inv -> {
            Episode e = inv.getArgument(0);
            e.setId(20L);
            return e;
        });

        EpisodeView view = service.addEpisode(1L, new CreateEpisodeRequest("Chapter One", 3, false, 0));

        assertThat(view.number()).isEqualTo(3);
        assertThat(view.title()).isEqualTo("Chapter One");
        assertThat(view.status()).isEqualTo("DRAFT");
    }

    @Test
    void addEpisode_autoIncrementsNumber_whenNumberNotProvided() {
        when(seriesRepo.findById(1L)).thenReturn(Optional.of(series(1L, "Series")));
        when(episodeRepo.countBySeriesId(1L)).thenReturn(4L);
        when(episodeRepo.save(any())).thenAnswer(inv -> {
            Episode e = inv.getArgument(0);
            e.setId(21L);
            return e;
        });

        EpisodeView view = service.addEpisode(1L, new CreateEpisodeRequest("Chapter Five", null, false, 0));

        assertThat(view.number()).isEqualTo(5);
    }

    @Test
    void addEpisode_throwsNotFound_whenSeriesDoesNotExist() {
        when(seriesRepo.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.addEpisode(99L, new CreateEpisodeRequest("Ep", 1, false, 0)))
                .isInstanceOf(NotFoundException.class);
    }

    // ── publish ───────────────────────────────────────────────────────────────

    @Test
    void publish_updatesEpisodeStatus_toPublished() {
        Episode ep = episode(1L, 1, "Pilot");
        when(episodeRepo.findById(1L)).thenReturn(Optional.of(ep));
        when(episodeRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));

        EpisodeView view = service.publish(1L, "PUBLISHED", null);

        assertThat(view.status()).isEqualTo("PUBLISHED");
    }

    @Test
    void publish_throwsNotFound_whenEpisodeDoesNotExist() {
        when(episodeRepo.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.publish(99L, "PUBLISHED", null))
                .isInstanceOf(NotFoundException.class);
    }

    // ── helpers ───────────────────────────────────────────────────────────────

    private Series series(Long id, String title) {
        Series s = new Series();
        s.setId(id);
        s.setCreatorId(1L);
        s.setTitle(title);
        s.setSlug(title.toLowerCase().replace(' ', '-'));
        s.setStatus("ONGOING");
        s.setRatingAvg(new BigDecimal("4.5"));
        s.setViewCount(1000L);
        s.setLikeCount(100);
        s.setPremium(false);
        return s;
    }

    private Episode episode(Long id, int number, String title) {
        Episode e = new Episode();
        e.setId(id);
        e.setSeriesId(1L);
        e.setNumber(number);
        e.setTitle(title);
        e.setStatus("PUBLISHED");
        e.setPremium(false);
        e.setCoinPrice(0);
        e.setViewCount(500L);
        return e;
    }
}
