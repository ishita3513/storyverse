# Kafka Architecture Analysis - StoryVerse

## Executive Summary

Based on the modular monolith architecture, StoryVerse has clear event-driven patterns. **Kafka should be placed as a shared infrastructure layer** that enables async communication between modules.

---

## Module Classification

### 📤 **EVENT PRODUCERS** (Generate Domain Events)

| Module | Events Generated | Rationale |
|--------|-----------------|-----------|
| **Creator** | • Series created<br>• Episode uploaded<br>• Content published<br>• Series/episode updated | Upload service processes new content, triggers downstream workflows |
| **Payments** | • Payment completed<br>• Subscription activated<br>• Coins purchased<br>• Tip received<br>• Refund issued | Financial transactions require reliable event delivery to ledger systems |
| **Reader** | • Progress saved/updated<br>• Episode completed<br>• Series finished | Reading activity data needed for analytics, recommendations |
| **Social** | • Follow/unfollow<br>• Like/unlike<br>• Comment added<br>• Bookmark added<br>• Comment replied | User social activities trigger notifications, feed updates, analytics |
| **Contests** | • Contest created<br>• Submission made<br>• Voting completed<br>• Winner announced | Contest state changes affect feeds, notifications, creator recognition |
| **Auth** | • User registered<br>• User deleted<br>• Email verified | User lifecycle events for downstream initialization |

### 📥 **EVENT CONSUMERS** (React to Domain Events)

| Module | Consumes | From Producers | Async Use Case |
|--------|----------|----------------|-----------------|
| **Feed** | • Episode published<br>• Social activities (follows, likes)<br>• Trending updates<br>• Contest submissions | Creator, Social, Contests | Index new content, update feed rankings, refresh trending row |
| **Catalog** | • Series/episode state changes<br>• Content metadata updates | Creator | Update search index, refresh series status |
| **Notifications** ⚠️ | • Follow events<br>• Comment mentions<br>• Likes/bookmarks<br>• Payments (tips)<br>• Contest notifications | Social, Reader, Payments, Contests | Send emails/push notifications (recommended separate module) |
| **Analytics** ⚠️ | • All user actions<br>• Reading progress<br>• Social interactions<br>• Payment transactions | All modules | Async event collection for BI/dashboards (recommended separate module) |
| **AI/Search** | • New series/episodes<br>• Metadata updates<br>• Content removed | Creator, Catalog | Index for embeddings, recommendations, full-text search |
| **Reader** | • Series/episode updates<br>• Content published | Creator, Catalog | Refresh cached reading lists |
| **Payments** | • External payment webhooks (via gateway)<br>• Dispute notifications | External providers | Webhook listener for payment confirmations |

⚠️ *Not yet implemented as separate modules*

---

## Recommended Event Streams (Topics)

### **High Priority** (Implement First)

```
1. creator.episodes.created
   • Event: EpisodeCreatedEvent (episodeId, seriesId, creatorId, title, uploadedAt)
   • Producers: Creator → CreatorUploadService.publishEpisode()
   • Consumers: Feed, Catalog, AI

2. social.activities
   • Event: SocialActivityEvent (type: LIKE|COMMENT|FOLLOW|BOOKMARK, userId, targetId, targetType, timestamp)
   • Producers: Social → SocialController
   • Consumers: Feed, Notifications ⚠️

3. payments.transactions
   • Event: PaymentTransactionEvent (transactionId, userId, creatorId, amount, type: SUBSCRIPTION|TIP|COIN_PURCHASE, timestamp)
   • Producers: Payments → PaymentsController
   • Consumers: Notifications ⚠️, Analytics ⚠️

4. reader.progress.updated
   • Event: ReadingProgressEvent (userId, episodeId, seriesId, progressPct, completedAt)
   • Producers: Reader → ReaderController.saveProgress()
   • Consumers: Feed (trending), Analytics ⚠️
```

### **Medium Priority** (Phase 2)

```
5. auth.users.lifecycle
   • Events: UserRegisteredEvent, UserDeletedEvent
   • Producers: Auth
   • Consumers: Analytics, Notifications ⚠️

6. contests.submissions
   • Event: ContestSubmissionEvent (contestId, submissionId, creatorId, timestamp)
   • Producers: Contests
   • Consumers: Feed, Notifications ⚠️
```

---

## Kafka Placement Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Spring Boot Backend                       │
│                     (storyverse-backend)                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐   ┌──────────────┐   ┌──────────────┐         │
│  │   Creator    │   │   Payments   │   │   Social     │         │
│  │   Module     │   │   Module     │   │   Module     │         │
│  │  (Producer)  │   │  (Producer)  │   │  (Producer)  │         │
│  └──────────────┘   └──────────────┘   └──────────────┘         │
│         │                   │                   │                │
│         └───────────────────┼───────────────────┘                │
│                             │                                   │
│                   ┌─────────▼────────┐                          │
│                   │  Kafka Producer  │                          │
│                   │   Libraries      │                          │
│                   │(Spring Kafka)    │                          │
│                   └────────┬─────────┘                          │
│                            │                                   │
├────────────────────────────┼──────────────────────────────────┤
│                     KAFKA BROKER CLUSTER                        │
│                    (docker-compose)                             │
│         Zookeeper | Broker 1 | Broker 2 | Broker 3            │
├────────────────────────────┼──────────────────────────────────┤
│                            │                                   │
│                   ┌────────▼─────────┐                         │
│                   │ Kafka Consumer   │                         │
│                   │   Libraries      │                         │
│                   │ (Spring Kafka)   │                         │
│                   └────────┬─────────┘                         │
│                            │                                   │
│  ┌──────────────┐   ┌──────▼────────┐   ┌──────────────┐      │
│  │    Feed      │   │  Catalog      │   │     AI       │      │
│  │   Module     │   │   Module      │   │   Module     │      │
│  │  (Consumer)  │   │  (Consumer)   │   │  (Consumer)  │      │
│  └──────────────┘   └───────────────┘   └──────────────┘      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Implementation Strategy

### **Phase 1: Foundation** (Weeks 1-2)

1. **Add Kafka Dependency**
   ```xml
   <!-- pom.xml -->
   <dependency>
       <groupId>org.springframework.kafka</groupId>
       <artifactId>spring-kafka</artifactId>
   </dependency>
   ```

2. **Create Shared Event Library** (`storyverse-backend/backend/src/main/java/com/storyverse/events/`)
   ```
   events/
   ├── domain/
   │   ├── DomainEvent.java (base interface/abstract class)
   │   ├── EpisodeCreatedEvent.java
   │   ├── SocialActivityEvent.java
   │   └── PaymentTransactionEvent.java
   ├── publisher/
   │   └── EventPublisher.java (Spring Kafka template wrapper)
   └── listener/
       ├── EpisodeEventListener.java
       └── SocialEventListener.java
   ```

3. **Update `docker-compose.yml`** (add Kafka + Zookeeper)
   ```yaml
   kafka:
     image: confluentinc/cp-kafka:7.5.0
     environment:
       KAFKA_BROKER_ID: 1
       KAFKA_ZOOKEEPER_CONNECT: zookeeper:2181
       # ... other config
   zookeeper:
     image: confluentinc/cp-zookeeper:7.5.0
     environment:
       ZOOKEEPER_CLIENT_PORT: 2181
   ```

4. **Producer Setup** (Creator Module)
   ```java
   @Service
   class CreatorUploadService {
       private final EventPublisher eventPublisher;
       
       public void publishEpisode(...) {
           // Save to DB
           // Publish event
           eventPublisher.publish(new EpisodeCreatedEvent(...));
       }
   }
   ```

### **Phase 2: Consumer Implementation** (Weeks 3-4)

1. **Feed Consumer** - Update rankings on episode publish
2. **Catalog Consumer** - Update search index
3. **Notification Consumer** ⚠️ - New microservice or embedded

### **Phase 3: Advanced** (Week 5+)

1. Saga pattern for distributed transactions
2. Event sourcing for audit trail
3. Dead-letter queues for failed messages
4. Schema Registry for event versioning

---

## Module-by-Module Consumer/Producer Matrix

```
                PRODUCER FOR
                    │
                    ├─ creator.episodes
                    │   └─ Consumers: Feed, Catalog, AI
                    │
CREATOR ───────────┼─ creator.series
                    │   └─ Consumers: Feed, Catalog, AI
                    │
                    └─ creator.content_published
                        └─ Consumers: Feed, Notifications ⚠️


PAYMENTS ─────────────┬─ payments.transaction_completed
                      │   └─ Consumers: Notifications ⚠️, Analytics ⚠️, Reader
                      │
                      └─ payments.tip_received
                          └─ Consumers: Notifications ⚠️, Analytics ⚠️


SOCIAL ───────────────┬─ social.follow_toggled
                      │   └─ Consumers: Notifications ⚠️, Analytics ⚠️
                      │
                      ├─ social.like_toggled
                      │   └─ Consumers: Feed, Notifications ⚠️, Analytics ⚠️
                      │
                      └─ social.comment_added
                          └─ Consumers: Notifications ⚠️, Analytics ⚠️


READER ────────────────── reader.progress_updated
                          └─ Consumers: Feed (ranking), Analytics ⚠️


CONTESTS ──────────────── contests.submission_made
                          └─ Consumers: Feed, Notifications ⚠️


FEED ────────────────────── (Pure consumer, no events produced)


CATALOG ────────────────── (Pure consumer, no events produced)


AI ────────────────────────┬─ ai.recommendations_generated
                           │   └─ Consumers: Feed
                           │
                           └─ (Can consume: creator.episodes for indexing)


AUTH ──────────────────────┬─ auth.user_registered
                           │   └─ Consumers: Notifications ⚠️, Analytics ⚠️
                           │
                           └─ auth.user_deleted
                               └─ Consumers: Analytics ⚠️
```

---

## Configuration Templates

### **application.yml** (Kafka Config)

```yaml
spring:
  kafka:
    bootstrap-servers: localhost:9092
    producer:
      key-serializer: org.apache.kafka.common.serialization.StringSerializer
      value-serializer: org.springframework.kafka.support.serializer.JsonSerializer
      acks: all  # Wait for all replicas
      retries: 3
    consumer:
      bootstrap-servers: localhost:9092
      group-id: storyverse-backend
      key-deserializer: org.apache.kafka.common.serialization.StringDeserializer
      value-deserializer: org.springframework.kafka.support.serializer.JsonDeserializer
      properties:
        spring.json.trusted.packages: "*"
      auto-offset-reset: earliest
```

### **docker-compose.yml** (Kafka Services)

```yaml
version: '3.8'
services:
  zookeeper:
    image: confluentinc/cp-zookeeper:7.5.0
    environment:
      ZOOKEEPER_CLIENT_PORT: 2181
      ZOOKEEPER_SYNC_LIMIT: 5
      ZOOKEEPER_INIT_LIMIT: 5

  kafka:
    image: confluentinc/cp-kafka:7.5.0
    depends_on:
      - zookeeper
    ports:
      - "9092:9092"
    environment:
      KAFKA_BROKER_ID: 1
      KAFKA_ZOOKEEPER_CONNECT: zookeeper:2181
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://kafka:29092,PLAINTEXT_HOST://localhost:9092
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: PLAINTEXT:PLAINTEXT,PLAINTEXT_HOST:PLAINTEXT
      KAFKA_INTER_BROKER_LISTENER_NAME: PLAINTEXT
      KAFKA_AUTO_CREATE_TOPICS_ENABLE: "true"
      KAFKA_LOG_RETENTION_HOURS: 168
      KAFKA_NUM_PARTITIONS: 3
```

---

## Risk Mitigation

| Risk | Mitigation |
|------|-----------|
| Message ordering across partitions | Use same key for related events (e.g., episodeId) |
| Duplicate event processing | Implement idempotent consumers or deduplication on timestamp+ID |
| Consumer lag | Monitor with Spring Kafka metrics; scale consumers if needed |
| Lost messages | Use `acks: all` + replication factor 3 |
| Network partition | Implement circuit breaker pattern; fallback to polling |
| Schema evolution | Use schema registry or versioned event classes |

---

## Implementation Checklist

- [ ] Add `spring-kafka` dependency to pom.xml
- [ ] Create event domain classes
- [ ] Create EventPublisher utility class
- [ ] Update docker-compose.yml with Kafka/Zookeeper
- [ ] Configure Kafka properties in application.yml
- [ ] Implement producer in Creator module
- [ ] Implement consumer in Feed module
- [ ] Add unit tests for event flow
- [ ] Add integration tests with embedded Kafka
- [ ] Document event schemas
- [ ] Set up monitoring (Prometheus + Grafana)
- [ ] Load test with representative event volume

---

## Q&A

**Q: Should we use event sourcing?**  
A: Start with event publishing only. Migrate to full event sourcing later if audit/replay needs arise.

**Q: Do we need separate notification microservice?**  
A: Yes, recommended. Keep it decoupled. Notifications are cross-cutting concern.

**Q: How many partitions per topic?**  
A: Start with 3 (matches broker count). Scale based on throughput needs.

**Q: What about payment webhooks?**  
A: Payments module acts as both producer (internal transactions) and consumer (external provider webhooks). Use separate endpoints for webhook ingestion.

