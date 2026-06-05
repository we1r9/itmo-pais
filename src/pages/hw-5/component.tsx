import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { HwPage } from '../../shared/ui/hw-page/component'
import { MermaidDiagram } from '../../shared/ui/mermaid-diagram/component'

const estimationCode = `DAU = 100M пользователей
Секунд в сутках = 86 400

Write: 500M твитов / 86 400 ≈ 5 800 TPS (avg). Пик (×3): ~17 400 TPS

Read: 100M × 50 запросов/день / 86 400 ≈ 58 000 RPS (avg). Пик (×3): ~174 000 RPS
Соотношение Read/Write ≈ 10:1 – значит система read-heavy, нужен агрессивный кэш

Storage: 5 800 TPS × 1 KB ≈ 5.8 MB/s write
  × 86 400 ≈ ~500 GB/сутки
  × 365 ≈ ~180 TB/год (только текст твитов)

Bandwidth:
  174 000 RPS × 5 KB (средний ответ с лентой) ≈ ~870 MB/s – ~7 Gbps пик`

const infraDiagram = `flowchart TB
    subgraph Edge["Edge Layer"]
        Users["100M DAU"]
        GeoDNS["GeoDNS\\nTTL 60s / Anycast"]
        CDN["CDN\\ncache hit > 95%"]
        WAF["WAF + Anti-DDoS\\nQRATOR / PT AF"]
    end
    subgraph LB_Layer["Load Balancing"]
        L4["L4 LB (NLB)\\nActive-Active / VRRP"]
        L7["L7 LB (NGINX/Envoy)\\nWeighted Least Connections"]
    end
    subgraph AppLayer["Application Layer (Kubernetes + Istio)"]
        APIGW["API Gateway\\nJWT / Rate Limiting / Routing"]
        TweetSvc["Tweet Service"]
        TimelineSvc["Timeline Service"]
        UserSvc["User Service"]
        SearchSvc["Search Service"]
        FollowSvc["Follow Service"]
        NotifSvc["Notification Service"]
        MLSvc["ML Recommendations"]
    end
    subgraph DataLayer["Data Layer"]
        PG["PostgreSQL\\nUsers / Follows\\nMaster + Replicas"]
        Cass["Cassandra\\nTweets / AP\\nHash Sharding"]
        Redis["Redis Cluster\\nCache / Sessions / AP"]
        ES["Elasticsearch\\nFull-text Search"]
        Kafka["Apache Kafka\\nEvent Bus / Audit Log"]
        S3["S3 Object Storage\\nMedia Files"]
    end
    Users --> GeoDNS
    GeoDNS --> CDN
    CDN --> WAF
    WAF --> L4
    L4 --> L7
    L7 --> APIGW
    APIGW --> TweetSvc
    APIGW --> TimelineSvc
    APIGW --> UserSvc
    APIGW --> SearchSvc
    APIGW --> FollowSvc
    TweetSvc --> Cass
    TweetSvc --> Kafka
    TweetSvc --> S3
    TimelineSvc --> Redis
    TimelineSvc --> Cass
    UserSvc --> PG
    SearchSvc --> ES
    FollowSvc --> PG
    MLSvc --> Redis
    Kafka --> ES
    Kafka --> NotifSvc
    Kafka --> MLSvc

    style APIGW fill:#27ae60,color:#fff
    style Kafka fill:#2c3e50,color:#fff
    style Redis fill:#e74c3c,color:#fff
    style PG fill:#e67e22,color:#fff
    style Cass fill:#8e44ad,color:#fff
    style ES fill:#2980b9,color:#fff`

const trafficDiagram = `sequenceDiagram
    participant U as Пользователь
    participant DNS as GeoDNS
    participant CDN as CDN + WAF
    participant LB as L4/L7 LB
    participant GW as API Gateway
    participant TL as Timeline Service
    participant RC as Redis Cache
    participant CS as Cassandra
    participant ML as ML Service

    U->>DNS: GET api.twitter-clone.ru
    DNS-->>U: IP ближайшего ЦОД
    U->>CDN: HTTPS запрос
    Note over CDN: WAF проверяет запрос
    CDN->>LB: Запрос пропущен
    LB->>GW: L7 routing /api/timeline
    Note over GW: JWT валидация, Rate check
    GW->>TL: getTimeline(userId, cursor)
    TL->>RC: GET timeline-userId
    alt Cache HIT (более 95% случаев)
        RC-->>TL: Кэшированная лента
    else Cache MISS
        TL->>CS: SELECT tweets ORDER BY created_at DESC LIMIT 50
        CS-->>TL: Список твитов
        TL->>RC: SET timeline-userId TTL=60s
    end
    opt ML-рекомендации включены
        TL->>ML: getRecommendations(userId)
        ML-->>TL: Рекомендованные tweet_ids
    end
    TL-->>GW: Timeline response JSON
    GW-->>CDN: Response
    CDN-->>U: 200 OK (p99 < 200ms)`

const multiDCDiagram = `flowchart TB
    subgraph Global["Глобальный уровень"]
        Users["100M DAU"]
        GeoDNS["GeoDNS + Anycast\\nTTL 60s"]
        CDN["CDN Edge PoPs\\nМосква / Новосибирск / СПб"]
    end
    subgraph DC1["ЦОД-1: Москва (~70% трафика)"]
        Stack1["WAF / LB / API GW\\nKubernetes – Stateless сервисы"]
        PG_M["PostgreSQL Master\\n+ Semi-sync Replica"]
        CASS1["Cassandra Ring\\n6 узлов / RF=3"]
        REDIS1["Redis Cluster\\n3M + 3R"]
        KAFKA1["Kafka\\n5 брокеров"]
        ES1["Elasticsearch\\n3 data nodes"]
        S3_1["S3 Object Storage"]
    end
    subgraph DC2["ЦОД-2: Новосибирск (~30% трафика)"]
        Stack2["WAF / LB / API GW\\nKubernetes – Stateless сервисы"]
        PG_S["PostgreSQL\\nAsync Replica"]
        CASS2["Cassandra Ring\\n6 узлов / RF=3"]
        REDIS2["Redis Cluster\\n3M + 3R"]
        KAFKA2["Kafka\\n4 брокера"]
        ES2["Elasticsearch\\n3 data nodes"]
        S3_2["S3 Object Storage"]
    end
    Users --> GeoDNS
    GeoDNS --> CDN
    CDN --> Stack1
    CDN --> Stack2
    Stack1 --> PG_M
    Stack1 --> CASS1
    Stack1 --> REDIS1
    Stack1 --> KAFKA1
    Stack1 --> ES1
    Stack1 --> S3_1
    Stack2 --> PG_S
    Stack2 --> CASS2
    Stack2 --> REDIS2
    Stack2 --> KAFKA2
    Stack2 --> ES2
    Stack2 --> S3_2
    PG_M -.->|"Async / RPO < 30s"| PG_S
    CASS1 -.->|"Multi-DC Async"| CASS2
    KAFKA1 -.->|"MirrorMaker 2.0"| KAFKA2
    S3_1 -.->|"Cross-Region"| S3_2

    style DC1 fill:#1a3a1a,stroke:#4a8a4a
    style DC2 fill:#1a2a3a,stroke:#4a6a8a
    style PG_M fill:#e67e22,color:#fff
    style PG_S fill:#f39c12,color:#fff
    style CASS1 fill:#8e44ad,color:#fff
    style CASS2 fill:#8e44ad,color:#fff
    style KAFKA1 fill:#2c3e50,color:#fff
    style KAFKA2 fill:#2c3e50,color:#fff
    style REDIS1 fill:#e74c3c,color:#fff
    style REDIS2 fill:#e74c3c,color:#fff`

export const Hw5 = () => (
  <HwPage title="Домашнее задание День 7">

    <p>
      Дизайн-документ для Twitter-подобной системы. Условие задачи: 100M DAU, 500M твитов/сутки,
      временная лента, подписки, поиск по твитам, ML-рекомендации (опционально). Требования – мультицод,
      катастрофоустойчивость, асинхронная репликация данных.
    </p>

    <h2>Функциональные и нефункциональные требования</h2>

    <h3>Функциональные требования</h3>
    <ul>
      <li>Публикация твитов – текст до 280 символов с вложениями (изображение, видео)</li>
      <li>Временная лента – хронологическая лента твитов от подписок пользователя</li>
      <li>Подписки – пользователь может подписаться или отписаться от другого пользователя</li>
      <li>Поиск по твитам с ранжированием по релевантности и времени</li>
      <li>ML-рекомендации – персонализированная лента рекомендаций на основе интересов пользователя</li>
    </ul>

    <h3>Нефункциональные требования</h3>
    <ul>
      <li>Доступность: не более 52 минут простоя в год (SLA 99.99%). Требуется мульти-датацентр</li>
      <li>Производительность: p99 latency чтения ленты &lt; 200 мс, p99 публикации твита &lt; 500 мс</li>
      <li>Масштаб нагрузки: 100M DAU, ~500M твитов/сутки – пиковый Write RPS ~17 400 TPS; Read RPS ~174 000 RPS пик</li>
      <li>Хранилище: ~500 GB/сутки текста, ~10 GB/сутки метаданные, медиа ~50 TB/сутки – ~20 PB/год</li>
      <li>Катастрофоустойчивость: RPO &lt; 30 секунд, RTO &lt; 5 минут. Требуется асинхронная репликация между ЦОД</li>
      <li>Compliance: хранение персональных данных на территории РФ (152-ФЗ), оба ЦОД должны быть расположены в России</li>
      <li>Наблюдаемость: метрики, логи, трейсы</li>
    </ul>

    <h3>Back-of-the-Envelope Estimation</h3>
    <SyntaxHighlighter
      language="text"
      style={vscDarkPlus}
      customStyle={{ borderRadius: 8, fontSize: 13, margin: '0 0 12px' }}
    >
      {estimationCode}
    </SyntaxHighlighter>

    <h2>Инфраструктура решения</h2>

    <h3>Edge Layer</h3>
    <p>
      GeoDNS с TTL 60s направляет пользователей в ближайший ЦОД по IP-геолокации. CDN в Pull-модели будет кэшировать статику (например, аватары, изображения, JS/CSS). Целевой cache hit rate &gt; 95%.
      WAF + Anti-DDoS будет первым эшелоном защиты, rate limiting по IP или токену. В РФ-контуре: QRATOR или
      PT Application Firewall (ФСТЭК-сертифицированные).
    </p>

    <h3>Load Balancing</h3>
    <p>
      L4 LB (NLB) отвечает за первичный прием TCP-соединений, Active-Active HA через VRRP/Keepalived.
      L7 LB (NGINX / Envoy) отвечает за content-based routing, TLS termination, Weighted Least Connections.
    </p>

    <h3>Application Layer</h3>
    <p>
      API Gateway (Kong / APISIX) – аутентификация JWT/OAuth2, rate limiting, routing, protocol translation.
      Микросервисы в Kubernetes – каждый сервис stateless, сессии хранятся в Redis, горизонтально масштабируемый. Service Mesh (Istio + Envoy sidecar) при 20+ сервисах: mTLS, circuit breaker,
      distributed tracing, canary deployments без изменения кода приложений.
    </p>

    <h3>Data Layer</h3>
    <p>
      PostgreSQL (Master + Semi-sync Replicas) будет хранить пользователей, подписки и критичные данные.
      Apache Cassandra отвечает за хранение твитов (write-heavy, AP-система по CAP). Redis Cluster – кэш лент,
      сессии, rate limiting. Elasticsearch – полнотекстовый поиск. Apache Kafka – event bus между
      сервисами, audit log. S3-совместимое хранилище хранит медиафайлы.
    </p>

    <h3>Observability Stack</h3>
    <p>
      Метрики: VictoriaMetrics + Grafana (RED Method: Rate, Errors, Duration).
      Логи: ELK Stack, structured JSON logs с Correlation ID.
      Трейсы: Jaeger через Envoy sidecar – distributed tracing по всем сервисам.
    </p>

    <h3>Схема инфраструктуры</h3>
    <MermaidDiagram chart={infraDiagram} />

    <h2>Архитектурная схема прохождения трафика</h2>

    <p>
      Типичный путь запроса: Client – DNS – CDN/WAF – LB – API GW – Services.
      Ниже продемонстрирован детальный сценарий открытия ленты пользователем.
    </p>

    <MermaidDiagram chart={trafficDiagram} />

    <h3>Fanout стратегия</h3>
    <p>
      Для системы с 100M DAU можно применить гибридный подход к формированию ленты:
    </p>
    <ul>
      <li>
        <strong>Fanout-on-Write</strong> для обычных пользователей (подписчиков &lt; 10 000): при
        публикации твита асинхронно через Kafka добавляем tweet_id в кэш ленты каждого подписчика.
        Мгновенное чтение ленты из Redis.
      </li>
      <li>
        <strong>Fanout-on-Read</strong> для знаменитостей (подписчиков &gt; 10 000): их твиты
        подмешиваются в ленту при чтении в реальном времени. Иначе один твит знаменитости с 50M
        подписчиков создал бы 50M операций записи, что убило бы систему.
      </li>
    </ul>

    <h2>Выбор хранилища для подсистем</h2>

    <h3>Пользователи и подписки – PostgreSQL</h3>
    <p>
      Данные пользователей и граф подписок требуют строгой консистентности. При
      регистрации, смене пароля, обновлении профиля недопустимы конфликты записи. PostgreSQL с Semi-sync
      репликацией обеспечивает RPO в считанные секунды. Граф подписок хорошо ложится на реляционную модель с
      индексами по <code>follower_id</code> и <code>followee_id</code>. Шардинг по{' '}
      <code>hash(user_id)</code> будет давать равномерное распределение нагрузки.
    </p>

    <h3>Твиты – Apache Cassandra</h3>
    <p>
      Твиты – это write-heavy нагрузка (5 800 TPS avg, до 17 400 TPS пик). Cassandra идеальна для такого профиля. Запись append-only, данные неизменяемы, что
      отлично ложится на LSM-tree архитектуру Cassandra. Шардинг через Consistent Hashing: при добавлении
      N+1 узла перераспределяется только ~1/N ключей. <code>partition key = user_id</code>,{' '}
      <code>clustering key = created_at DESC</code> дает эффективное чтение ленты конкретного пользователя.
    </p>

    <h3>Кэш лент и сессии – Redis Cluster</h3>
    <p>
      У нас Read/Write ≈ 10:1, поэтому агрессивное кэширование критично. Паттерн Cache-Aside:
      при cache miss идем в Cassandra, результат кладем в Redis с TTL 60s. Redis Cluster – AP-система,
      sub-millisecond latency. Для защиты от Thundering Herd применяем Mutex Lock и Jitter TTL.
      Целевой cache hit rate &gt; 95%.
    </p>

    <h3>Поиск по твитам – Elasticsearch</h3>
    <p>
      Полнотекстовый поиск требует инвертированного индекса. Твиты индексируются асинхронно через Kafka. Индекс шардирован по времени для эффективной
      ротации старых данных. Ранжирование по комбинации релевантности и свежести.
    </p>

    <h3>Event Bus – Apache Kafka</h3>
    <p>
      Log-based стрим-платформа. Используется для асинхронной
      коммуникации между сервисами: fanout твитов в ленты, индексация в Elasticsearch, уведомления,
      аналитика. Retention 7 дней, replay возможен в любой момент. <code>Partition key = userId</code> дает гарантию порядка обработки событий
      одного пользователя.
    </p>

    <h3>Медиафайлы – S3-совместимое объектное хранилище</h3>
    <p>
      Изображения и видео – неструктурированные данные большого объема (~50 TB/сутки). Object Storage
      обеспечивает практически неограниченный scale-out, встроенную репликацию между ЦОД и интеграцию
      с CDN. Версионирование URL (<code>/media/v3/image.jpg</code>) вместо cache invalidation надежнее.
    </p>

    <h3>Сводная таблица хранилищ</h3>
    <table>
      <thead>
        <tr>
          <th>Подсистема</th>
          <th>Хранилище</th>
          <th>CAP</th>
          <th>Шардинг</th>
          <th>Обоснование</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Пользователи, подписки</td>
          <td>PostgreSQL</td>
          <td>CP</td>
          <td>Hash(user_id)</td>
          <td>ACID, строгая консистентность</td>
        </tr>
        <tr>
          <td>Твиты</td>
          <td>Cassandra</td>
          <td>AP</td>
          <td>Consistent Hashing</td>
          <td>Write-heavy, append-only, горизонтальный scale</td>
        </tr>
        <tr>
          <td>Кэш лент, сессии</td>
          <td>Redis Cluster</td>
          <td>AP</td>
          <td>Hash slots</td>
          <td>Sub-ms latency, cache hit &gt; 95%</td>
        </tr>
        <tr>
          <td>Поиск</td>
          <td>Elasticsearch</td>
          <td>–</td>
          <td>Time-based indices</td>
          <td>Инвертированный индекс, полнотекстовый поиск</td>
        </tr>
        <tr>
          <td>Event Bus</td>
          <td>Kafka</td>
          <td>–</td>
          <td>Partition по userId</td>
          <td>Миллионы msg/s, replay, decoupling</td>
        </tr>
        <tr>
          <td>Медиа</td>
          <td>S3 Object Storage</td>
          <td>AP</td>
          <td>Бакеты по типу контента</td>
          <td>Неограниченный scale, CDN-интеграция</td>
        </tr>
      </tbody>
    </table>

    <h2>План масштабирования и Disaster Recovery Plan</h2>

    <h3>Принципы масштабирования</h3>
    <p>
      Все сервисы – стейтлесс (сессии в Redis, файлы в S3, конфиг в ConfigMap). Если
      сервис не может работать на 100 копиях – пересматриваем архитектуру. Scale Out для Application Layer – линейный рост стоимости, N-1 узлов продолжают работу при отказе.
      Scale Up только для БД Master и ML-инференса (GPU) – где горизонтальное масштабирование затруднено.
    </p>

    <h3>Application Layer – автоскейлинг в Kubernetes</h3>
    <ul>
      <li>HPA (Horizontal Pod Autoscaler) по метрикам CPU &gt; 60% и RPS per pod</li>
      <li>Минимум 6 реплик на сервис (×6 – частый первый шаг Scale Out для API layer)</li>
      <li>Timeline Service: 20–100 подов (самый нагруженный, 174K RPS пик)</li>
      <li>Tweet Service: 10–50 подов (write path, 17K TPS пик)</li>
      <li>Search Service: 10–30 подов</li>
    </ul>

    <h3>Data Layer – масштабирование хранилищ</h3>
    <ul>
      <li>PostgreSQL: Master (Scale Up: 64 vCPU, 256 GB RAM) + 4 Read Replicas для распределения read-нагрузки. При достижении потолка – шардинг по hash(user_id)</li>
      <li>Cassandra: начинаем с 12 узлов (RF=3), добавляем узлы – Consistent Hashing перераспределяет только ~1/N ключей</li>
      <li>Redis Cluster: 6 master + 6 replica узлов, расширение через resharding hash slots</li>
      <li>Kafka: 9 брокеров, 3 партиции на топик – при росте увеличиваем количество партиций и consumers</li>
      <li>Elasticsearch: 6 data-узлов, daily index rotation, cold storage для данных старше 30 дней</li>
    </ul>

    <h3>Метрики Disaster Recovery</h3>
    <table>
      <thead>
        <tr>
          <th>Метрика</th>
          <th>Цель</th>
          <th>Как достигается</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>RTO (Recovery Time Objective)</td>
          <td>&lt; 5 минут</td>
          <td>Active-Active Multi-DC, автоматический failover через GeoDNS</td>
        </tr>
        <tr>
          <td>RPO (Recovery Point Objective)</td>
          <td>&lt; 30 секунд</td>
          <td>Async-репликация Cassandra/Kafka между ЦОД, Semi-sync PostgreSQL</td>
        </tr>
        <tr>
          <td>SLA</td>
          <td>99.99%</td>
          <td>Отсутствие SPoF на каждом уровне, N+1 redundancy</td>
        </tr>
      </tbody>
    </table>

    <h3>Сценарии отказов</h3>
    <p>
      Отказ одного сервиса – Circuit Breaker (Closed – Open – Half-Open) через Envoy
      в Service Mesh. Graceful Degradation: если ML-сервис недоступен, лента показывается без
      рекомендаций (в хронологическом порядке). Retry с Exponential Backoff (1с – 2с – 4с – 8с) + Jitter.
    </p>
    <p>
      Отказ узла БД – для PostgreSQL: автоматический failover на Semi-sync реплику
      через Patroni (&lt; 30 секунд). Для Cassandra: кластер продолжает работу при потере узлов
      (RF=3, CL=QUORUM – переживает потерю 1 узла из 3). Для Redis: Sentinel автоматически
      промотирует replica в master.
    </p>
    <p>
      Отказ ЦОД – GeoDNS перенаправляет трафик на второй ЦОД (TTL 60s – полное
      переключение за 1–2 минуты). Kafka MirrorMaker обеспечивает доступность событий. Потери данных
      в пределах RPO (&lt; 30 секунд).
    </p>
    <p>
      Bulkhead Pattern – изоляция пулов соединений между сервисами. Отказ Search
      Service не влияет на Timeline Service. Chaos Engineering – регулярные GameDay:
      убиваем случайный под/узел/ЦОД и проверяем автоматическое восстановление.
    </p>

    <h2>Схема решения с учетом мульти-ЦОД</h2>

    <p>
      Конфигурация: Active-Active, два ЦОД на территории РФ. Active-Active
      обусловлен требованием SLA 99.99%. Оба ЦОД принимают
      трафик, failover за секунды через GeoDNS/BGP. Compliance с 152-ФЗ: оба ЦОД в России.
      ЦОД-1 – Москва (~70% трафика), ЦОД-2 – Новосибирск (~30% трафика).
    </p>

    <MermaidDiagram chart={multiDCDiagram} />

    <h3>Стратегия репликации между ЦОД</h3>
    <p>
      PostgreSQL: Master в ЦОД-1 (Москва), Semi-sync реплика – в том же ЦОД для
      read offload, Async реплика – в ЦОД-2. Write-запрос из ЦОД-2 проксируется на Master – +30–50 мс
      latency на запись, зато консистентность гарантирована. При отказе ЦОД-1 реплика промотируется
      через Patroni.
    </p>
    <p>
      Cassandra: NetworkTopologyStrategy с RF=3 в каждом ЦОД. Для записи –
      CL=LOCAL_QUORUM (подтверждение от локального ЦОД), для чтения – CL=LOCAL_ONE (минимальная
      latency). Eventual consistency между ЦОД допустима для твитов.
    </p>
    <p>
      Kafka: MirrorMaker 2.0 реплицирует топики между кластерами. При отказе ЦОД
      consumer groups переключаются на реплицированные топики.
    </p>
    <p>
      Redis: кэш не реплицируется между ЦОД – каждый ЦОД прогревает свой кэш
      независимо. При failover происходит холодный старт кэша, нагрузка временно возрастает на
      Cassandra (но предусмотрен запас по capacity).
    </p>
    <p>
      Read-Your-Writes Consistency: для собственных данных пользователя Timeline
      Service всегда читает из Cassandra с CL=LOCAL_QUORUM, а не из кэша. Для ленты подписок
      eventual consistency допустима – задержка в пару секунд незаметна.
    </p>

  </HwPage>
)
