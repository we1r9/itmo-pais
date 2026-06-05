import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { HwPage } from '../../shared/ui/hw-page/component'
import { MermaidDiagram } from '../../shared/ui/mermaid-diagram/component'

const erDiagram = `erDiagram
    BOOK {
        VARCHAR isbn PK
        VARCHAR title
        INT year
        VARCHAR genre
    }
    AUTHOR {
        INT author_id PK
        VARCHAR first_name
        VARCHAR last_name
        VARCHAR country
    }
    READER {
        INT reader_id PK
        VARCHAR first_name
        VARCHAR last_name
        VARCHAR email
        DATE registered_at
    }
    COPY {
        INT copy_id PK
        VARCHAR isbn FK
    }
    LOAN {
        INT loan_id PK
        INT copy_id FK
        INT reader_id FK
        DATE loan_date
        DATE return_date
        ENUM status
    }
    BOOK_AUTHOR {
        VARCHAR isbn FK
        INT author_id FK
    }
    BOOK ||--o{ COPY : ""
    BOOK ||--o{ BOOK_AUTHOR : ""
    AUTHOR ||--o{ BOOK_AUTHOR : ""
    COPY ||--o{ LOAN : ""
    READER ||--o{ LOAN : ""`

const flowDiagram = `flowchart LR
    BOOK["Book\\n(isbn)"]
    AUTHOR["Author\\n(author_id)"]
    READER["Reader\\n(reader_id)"]
    COPY["Copy\\n(copy_id)"]
    LOAN["Loan\\n(loan_id)"]
    BA["Book_Author"]

    AUTHOR -- "M:N" --- BA
    BA --- BOOK
    BOOK -- "1:N" --> COPY
    COPY -- "1:N" --> LOAN
    READER -- "1:N" --> LOAN`

const sqlSource = `CREATE TABLE Book (
    isbn        VARCHAR(17) PRIMARY KEY,
    title       VARCHAR(255) NOT NULL,
    year        INT NOT NULL,
    genre       VARCHAR(100)
);

CREATE TABLE Author (
    author_id   SERIAL PRIMARY KEY,
    first_name  VARCHAR(100) NOT NULL,
    last_name   VARCHAR(100) NOT NULL,
    country     VARCHAR(100)
);

CREATE TABLE Book_Author (
    isbn        VARCHAR(17) REFERENCES Book(isbn),
    author_id   INT REFERENCES Author(author_id),
    PRIMARY KEY (isbn, author_id)
);

CREATE TABLE Reader (
    reader_id    SERIAL PRIMARY KEY,
    first_name   VARCHAR(100) NOT NULL,
    last_name    VARCHAR(100) NOT NULL,
    email        VARCHAR(255) UNIQUE NOT NULL,
    registered_at DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE Copy (
    copy_id     SERIAL PRIMARY KEY,
    isbn        VARCHAR(17) REFERENCES Book(isbn) NOT NULL
);

CREATE TABLE Loan (
    loan_id     SERIAL PRIMARY KEY,
    copy_id     INT REFERENCES Copy(copy_id) NOT NULL,
    reader_id   INT REFERENCES Reader(reader_id) NOT NULL,
    loan_date   DATE NOT NULL DEFAULT CURRENT_DATE,
    return_date DATE,
    status      VARCHAR(20) NOT NULL DEFAULT 'выдана'
                CHECK (status IN ('выдана', 'возвращена', 'просрочена'))
);`

export const Hw2 = () => (
  <HwPage title="Домашнее задание День 3">

    <h2>Часть 1</h2>

    <h3>Сущности и атрибуты</h3>

    <table>
      <thead>
        <tr>
          <th>Сущность</th>
          <th>Атрибуты</th>
          <th>Primary Key</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Book</strong></td>
          <td><code>isbn</code> (VARCHAR), <code>title</code> (VARCHAR), <code>year</code> (INT), <code>genre</code> (VARCHAR)</td>
          <td><code>isbn</code></td>
        </tr>
        <tr>
          <td><strong>Author</strong></td>
          <td><code>author_id</code> (INT), <code>first_name</code> (VARCHAR), <code>last_name</code> (VARCHAR), <code>country</code> (VARCHAR)</td>
          <td><code>author_id</code></td>
        </tr>
        <tr>
          <td><strong>Reader</strong></td>
          <td><code>reader_id</code> (INT), <code>first_name</code> (VARCHAR), <code>last_name</code> (VARCHAR), <code>email</code> (VARCHAR, UNIQUE), <code>registered_at</code> (DATE)</td>
          <td><code>reader_id</code></td>
        </tr>
        <tr>
          <td><strong>Copy</strong></td>
          <td><code>copy_id</code> (INT), <code>isbn</code> (VARCHAR, FK – Book)</td>
          <td><code>copy_id</code></td>
        </tr>
        <tr>
          <td><strong>Loan</strong></td>
          <td><code>loan_id</code> (INT), <code>copy_id</code> (FK – Copy), <code>reader_id</code> (FK – Reader), <code>loan_date</code> (DATE), <code>return_date</code> (DATE, NULL), <code>status</code> (ENUM)</td>
          <td><code>loan_id</code></td>
        </tr>
        <tr>
          <td><strong>Book_Author</strong></td>
          <td><code>isbn</code> (FK – Book), <code>author_id</code> (FK – Author)</td>
          <td>(<code>isbn</code>, <code>author_id</code>) – составной</td>
        </tr>
      </tbody>
    </table>

    <h3>Связи между сущностями</h3>

    <table>
      <thead>
        <tr>
          <th>Связь</th>
          <th>Тип</th>
          <th>Описание</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Book – Author</td>
          <td><strong>M:N</strong></td>
          <td>Одна книга может иметь нескольких авторов, один автор может написать несколько книг. Реализуется через промежуточную таблицу <code>Book_Author</code></td>
        </tr>
        <tr>
          <td>Book – Copy</td>
          <td><strong>1:N</strong></td>
          <td>Одна книга может существовать в нескольких экземплярах. Каждый экземпляр принадлежит ровно одной книге</td>
        </tr>
        <tr>
          <td>Copy – Loan</td>
          <td><strong>1:N</strong></td>
          <td>Один экземпляр может быть выдан многократно (в разное время). Каждая выдача относится к одному конкретному экземпляру</td>
        </tr>
        <tr>
          <td>Reader – Loan</td>
          <td><strong>1:N</strong></td>
          <td>Один читатель может совершить несколько выдач. Каждая выдача оформлена на одного читателя</td>
        </tr>
      </tbody>
    </table>

    <p>
      По условию задачи библиотека отслеживает количество экземпляров каждой книги. Если бы
      выдача (<code>Loan</code>) ссылалась напрямую на <code>Book</code>, мы не смогли бы
      различить, какой именно физический экземпляр выдан. Введение сущности <code>Copy</code>{' '}
      решает эту проблему: каждый экземпляр имеет уникальный <code>copy_id</code>, а количество
      экземпляров книги – это <code>COUNT(*)</code> записей в таблице <code>Copy</code> с данным <code>isbn</code>.
    </p>

    <h3>ER-диаграмма</h3>
    <MermaidDiagram chart={erDiagram} />

    <h3>Диаграмма связностей</h3>
    <MermaidDiagram chart={flowDiagram} />

    <h2>Часть 2</h2>

    <h3>Реляционная схема</h3>
    <table>
      <thead>
        <tr>
          <th>Таблица</th>
          <th>Атрибуты</th>
          <th>Внешние ключи</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Book</strong></td>
          <td><u>isbn</u>, title, year, genre</td>
          <td>–</td>
        </tr>
        <tr>
          <td><strong>Author</strong></td>
          <td><u>author_id</u>, first_name, last_name, country</td>
          <td>–</td>
        </tr>
        <tr>
          <td><strong>Book_Author</strong></td>
          <td><u>isbn</u>, <u>author_id</u></td>
          <td><code>isbn</code> – Book, <code>author_id</code> – Author</td>
        </tr>
        <tr>
          <td><strong>Reader</strong></td>
          <td><u>reader_id</u>, first_name, last_name, email, registered_at</td>
          <td>–</td>
        </tr>
        <tr>
          <td><strong>Copy</strong></td>
          <td><u>copy_id</u>, isbn</td>
          <td><code>isbn</code> – Book</td>
        </tr>
        <tr>
          <td><strong>Loan</strong></td>
          <td><u>loan_id</u>, copy_id, reader_id, loan_date, return_date, status</td>
          <td><code>copy_id</code> – Copy, <code>reader_id</code> – Reader</td>
        </tr>
      </tbody>
    </table>

    <h3>SQL-описание таблиц</h3>
    <SyntaxHighlighter
      language="sql"
      style={vscDarkPlus}
      showLineNumbers
      customStyle={{ borderRadius: 8, fontSize: 13, margin: '0 0 12px' }}
    >
      {sqlSource}
    </SyntaxHighlighter>

    <h3>Проверка нормализации</h3>

    <p>
      Первая нормальная форма (1NF) выполняется. Каждое поле содержит одно значение. Авторы книги не хранятся
      списком в таблице <code>Book</code> – вместо этого связь вынесена в отдельную таблицу{' '}
      <code>Book_Author</code>. Если бы авторы хранились строкой в одном поле, 1NF была бы нарушена.
    </p>

    <p>
      Вторая нормальная форма (2NF) выполняется. Частичные зависимости возможны
      только при составном ключе. В схеме составной ключ только в <code>Book_Author</code> ({' '}
      <code>isbn</code>, <code>author_id</code>), и эта таблица не содержит неключевых атрибутов –
      частичных зависимостей нет. В остальных таблицах ключи простые, поэтому 2NF выполняется автоматически.
    </p>

    <p>
      Третья нормальная форма (3NF) выполняется. В таблице <code>Loan</code> поле{' '}
      <code>status</code> может казаться производным от <code>return_date</code>, однако статус
      «просрочена» зависит от бизнес-правила (сравнение с допустимым сроком), а не только от даты.
      Поэтому хранение <code>status</code> как отдельного поля оправдано и 3NF не нарушает.
    </p>

    <h3>Возможные улучшения</h3>
    <p>
      BCNF требует, чтобы каждый детерминант был потенциальным ключом.
      Схема уже соответствует BCNF – во всех таблицах единственные детерминанты это первичные ключи. Ниже приведена таблица с другими воможными доработками.
    </p>

    <table>
      <thead>
        <tr>
          <th>Улучшение</th>
          <th>Описание</th>
          <th>Обоснование</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Вынести <code>genre</code> в отдельную таблицу</td>
          <td><code>Genre(genre_id, name)</code> + FK в Book</td>
          <td>Устранение дублирования строк жанров, возможность M:N связи жанров с книгой</td>
        </tr>
        <tr>
          <td>Вынести <code>country</code> в справочник</td>
          <td><code>Country(country_id, name)</code> + FK в Author</td>
          <td>Стандартизация названий стран, исключение опечаток</td>
        </tr>
        <tr>
          <td>Добавить индексы</td>
          <td><code>INDEX</code> на <code>Loan.reader_id</code>, <code>Loan.copy_id</code>, <code>Copy.isbn</code></td>
          <td>Ускорение частых запросов: поиск выдач по читателю, проверка доступности копий</td>
        </tr>
        <tr>
          <td>Добавить <code>due_date</code> в Loan</td>
          <td>Поле с датой, к которой нужно вернуть книгу</td>
          <td>Позволяет автоматически вычислять статус «просрочена» без ручного обновления</td>
        </tr>
      </tbody>
    </table>

  </HwPage>
)
