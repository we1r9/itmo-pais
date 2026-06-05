import { HwPage } from '../../shared/ui/hw-page/component'
import { MermaidDiagram } from '../../shared/ui/mermaid-diagram/component'

const contextDiagram = `flowchart TB
    subgraph Actors["Действующие лица"]
        User["Пользователь"]
        Mod["Модератор"]
    end

    Sys["Twitter-like System\\nМикросервисная платформа\\nлента / подписки / поиск / рекомендации"]

    subgraph ExtSys["Внешние системы"]
        CDN["CDN\\nVK CDN / Yandex CDN"]
        Push["Push Service\\nFCM / APNs"]
        Email["Email Service\\nSMTP"]
        SMS["SMS Gateway\\n2FA / верификация"]
    end

    User -- "HTTPS / WebSocket" --> Sys
    Mod -- "HTTPS (Admin Panel)" --> Sys
    Sys -- "HTTPS" --> CDN
    Sys -. "async / HTTPS" .-> Push
    Sys -. "async / SMTP" .-> Email
    Sys -. "async / HTTPS" .-> SMS

    style Sys fill:#1168bd,color:#fff
    style User fill:#08427b,color:#fff
    style Mod fill:#08427b,color:#fff
    style CDN fill:#555,color:#fff
    style Push fill:#555,color:#fff
    style Email fill:#555,color:#fff
    style SMS fill:#555,color:#fff`

const containerDiagram = `flowchart TB
    User["Пользователь"]

    subgraph Clients["Клиенты"]
        Web["Web App\\nReact SPA"]
        Mobile["Mobile App\\niOS / Android"]
    end

    subgraph Edge["Edge Layer"]
        GW["API Gateway\\nKong / APISIX\\nJWT · Rate Limit · Routing"]
    end

    subgraph Services["Микросервисы (Kubernetes)"]
        TweetSvc["Tweet Service\\nGo / gRPC"]
        TimelineSvc["Timeline Service\\nGo / gRPC"]
        UserSvc["User Service\\nGo / gRPC"]
        SearchSvc["Search Service\\nJava / gRPC"]
        NotifSvc["Notification Service\\nGo / gRPC"]
    end

    subgraph Data["Data Layer"]
        PG["PostgreSQL\\nUsers · Follows (CP)"]
        Cass["Cassandra\\nTweets (AP)"]
        Redis["Redis Cluster\\nTimeline Cache"]
        ES["Elasticsearch\\nПолнотекстовый поиск"]
        Kafka["Apache Kafka\\nEvent Bus"]
        S3["S3 Storage\\nМедиа-файлы"]
    end

    subgraph Ext["Внешние системы"]
        CDN["CDN\\nСтатика и медиа"]
        FCM["FCM / APNs\\nPush-уведомления"]
    end

    User --> Web
    User --> Mobile
    Web -- "REST / sync" --> GW
    Mobile -- "REST / sync" --> GW
    GW -- "gRPC / sync" --> TweetSvc
    GW -- "gRPC / sync" --> TimelineSvc
    GW -- "gRPC / sync" --> UserSvc
    GW -- "gRPC / sync" --> SearchSvc

    TweetSvc -- "sync / CQL" --> Cass
    TweetSvc -- "sync / HTTPS" --> S3
    TweetSvc -. "async / tweet.created" .-> Kafka

    TimelineSvc -- "sync" --> Redis
    TimelineSvc -- "sync / CQL (cache miss)" --> Cass

    UserSvc -- "sync / SQL" --> PG
    SearchSvc -- "sync / REST" --> ES

    Kafka -. "async / fanout" .-> TimelineSvc
    Kafka -. "async / индексация" .-> SearchSvc
    Kafka -. "async / триггер" .-> NotifSvc

    NotifSvc -. "async / HTTPS" .-> FCM
    Web -- "HTTPS" --> CDN
    Mobile -- "HTTPS" --> CDN

    style User fill:#08427b,color:#fff
    style Web fill:#1168bd,color:#fff
    style Mobile fill:#1168bd,color:#fff
    style GW fill:#1168bd,color:#fff
    style TweetSvc fill:#1168bd,color:#fff
    style TimelineSvc fill:#1168bd,color:#fff
    style UserSvc fill:#1168bd,color:#fff
    style SearchSvc fill:#1168bd,color:#fff
    style NotifSvc fill:#1168bd,color:#fff
    style PG fill:#1168bd,color:#fff
    style Cass fill:#1168bd,color:#fff
    style Redis fill:#1168bd,color:#fff
    style ES fill:#1168bd,color:#fff
    style Kafka fill:#1168bd,color:#fff
    style S3 fill:#1168bd,color:#fff
    style CDN fill:#666,color:#fff
    style FCM fill:#666,color:#fff`

export const Hw6 = () => (
  <HwPage title="Домашнее задание День 9">

    <p>
      Возьмем систему из прошлого домашнего задания. Это Twitter-подобная система с 100M DAU и 500M твитов в сутки. Построим две диаграммы
      в нотации C4: Уровень 1 – Context (для стейкхолдеров) и Уровень 2 – Container
      (для архитекторов и разработчиков). Обозначены синхронные и асинхронные связи, показаны
      API, брокер, БД и внешние системы.
    </p>

    <h2>Уровень 1</h2>

    <p>
      Кто пользуется системой и какие внешние системы вокруг. Context-диаграмма предназначена для
      всех стейкхолдеров и не требует технических знаний.
    </p>

    <MermaidDiagram chart={contextDiagram} />

    <h2>Уровень 2</h2>

    <p>
      Углубляемся внутрь системы, здесь отображены крупные технические блоки и связи между ними. Container-диаграмма
      предназначена для архитекторов и разработчиков. Сплошная стрелка – синхронная связь,
      пунктирная – асинхронная (через Kafka).
    </p>

    <MermaidDiagram chart={containerDiagram} />

    <h2>Пояснение связей</h2>

    <h3>Синхронные связи</h3>
    <p>
      Client – API Gateway – Services – БД. Протоколы: REST на внешнем периметре и gRPC внутри между сервисами. Синхронность означает, что
      клиент ждет ответа – это критично для операций чтения ленты и публикации твита.
    </p>

    <h3>Асинхронные связи</h3>
    <p>
      Services – Kafka – Consumer Services. Используется для трех целей: decoupling{' '}
      (producer не ждет consumer), spike absorption (Kafka буферизует всплески нагрузки)
      и retry semantics (DLQ для неуспешных сообщений). Ключевое событие{' '}
      <code>tweet.created</code> запускает fanout в ленты подписчиков, индексацию в Elasticsearch
      и отправку уведомлений параллельно, без блокировки основного потока записи.
    </p>

  </HwPage>
)
