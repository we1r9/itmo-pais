import { useState } from 'react'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { HwPage } from '../../shared/ui/hw-page/component'
import styles from './styles.module.css'

const htmlSource = `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <title>Hello World</title>
  <style>
    .container {
      text-align: center;
      margin-top: 100px;
      font-family: sans-serif;
    }
    h1 {
      transition: color 0.3s ease;
    }
    button {
      margin: 8px;
      padding: 10px 24px;
      font-size: 16px;
      cursor: pointer;
      border: none;
      border-radius: 6px;
    }
    .green  { background: #e8f5e9; color: #4CAF50; }
    .orange { background: #fff3e0; color: #FF9800; }
  </style>
</head>
<body>
  <div class="container">
    <h1 id="text">Hello World</h1>
    <button class="green"  onclick="setColor('#4CAF50')">Зеленый</button>
    <button class="orange" onclick="setColor('#FF9800')">Оранжевый</button>
  </div>
  <script>
    function setColor(color) {
      document.getElementById('text').style.color = color;
    }
  </script>
</body>
</html>`

const HelloWorldDemo = () => {
  const [color, setColor] = useState('#ffffff')

  return (
    <div className={styles.demo}>
      <p className={styles.demoText} style={{ color }}>Hello World</p>
      <div className={styles.demoButtons}>
        <button className={styles.btnGreen} onClick={() => setColor('#4CAF50')}>
          Зеленый
        </button>
        <button className={styles.btnOrange} onClick={() => setColor('#FF9800')}>
          Оранжевый
        </button>
      </div>
    </div>
  )
}

export const Hw1 = () => (
  <HwPage title="Домашнее задание День 2">

    <HelloWorldDemo />

    <p></p>

    <p>
      Реализована программа «Hello World» с интерактивной сменой цвета текста.
      Приложение содержит заголовок «Hello World» и две кнопки, при нажатии на которые
      цвет шрифта переключается на зеленый и оранжевый соответственно. Код программы:
    </p>

    <p></p>

    <SyntaxHighlighter
      language="html"
      style={vscDarkPlus}
      showLineNumbers
      customStyle={{ borderRadius: 8, fontSize: 13, margin: '0 0 12px' }}
    >
      {htmlSource}
    </SyntaxHighlighter>

    <p>
      Также код доступен в GitHub-репозитории по ссылке:{' '}
      <a href="https://github.com/we1r9/itmo-pais/blob/main/src/pages/hw-1/component.tsx" target="_blank" rel="noreferrer">
        github.com/we1r9/itmo-pais
      </a>.
    </p>

    <h2>Используемые технологии</h2>

    <ul>
      <li>
        <strong>HTML5</strong> – разметка структуры страницы (заголовок, кнопки, контейнеры).
        Стандарт веб-документов, поддерживается всеми браузерами без дополнительных зависимостей.
      </li>
      <li>
        <strong>CSS3</strong> – стилизация элементов: цвета, отступы, шрифты, анимации переходов
        цвета. Позволяет задать плавный <code>transition</code> при смене цвета шрифта, что улучшает UX.
      </li>
      <li>
        <strong>JavaScript (ES6+)</strong> – логика взаимодействия: обработка кликов по кнопкам
        и динамическое изменение CSS-свойства <code>color</code> у целевого элемента через DOM API.
      </li>
    </ul>

    <p>
      Для данной задачи фреймворк (React, Vue, Angular) избыточен. Приложение содержит одну
      страницу с двумя обработчиками событий – нет маршрутизации, нет состояния, нет
      асинхронных запросов. Чистый HTML/CSS/JS обеспечивает:
    </p>
    <ul>
      <li>Нулевые внешние зависимости и минимальный размер (менее 5 КБ).</li>
      <li>Мгновенную загрузку без этапа сборки.</li>
      <li>Простоту для демонстрации базовых принципов frontend-разработки.</li>
    </ul>
    <p>
      В реальном продукте с ростом функциональности (авторизация, серверные запросы, управление
      состоянием) переход на React или Vue стал бы обоснованным.
    </p>

    <h2>Backend</h2>
    <p>
      В текущей реализации серверная часть не требуется: приложение работает полностью на
      стороне клиента (client-side rendering), не обращается к API и не хранит данных.
      Статический HTML-файл может быть размещен на любом хостинге без серверной логики
      (GitHub Pages, Vercel, Netlify).
    </p>
    <p>
      Если бы задача расширялась (например, сохранение выбранного цвета для пользователя,
      аутентификация, хранение настроек), разумным выбором стека для бэкенда стал бы:
    </p>

    <table>
      <thead>
        <tr>
          <th>Компонент</th>
          <th>Технология</th>
          <th>Обоснование</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Сервер</td>
          <td><strong>Node.js</strong></td>
          <td>Единый язык (JS) на фронте и бэке, минимальный порог входа, большая экосистема npm</td>
        </tr>
        <tr>
          <td>База данных</td>
          <td><strong>PostgreSQL</strong></td>
          <td>ACID-гарантии, надежность, бесплатность, подходит для структурированных данных пользователей</td>
        </tr>
        <tr>
          <td>Кэш</td>
          <td><strong>Redis</strong></td>
          <td>Хранение сессий и пользовательских настроек в памяти для быстрого доступа</td>
        </tr>
        <tr>
          <td>API</td>
          <td><strong>REST</strong></td>
          <td>Простота реализации для CRUD-операций, понятный контракт для frontend-разработчика</td>
        </tr>
      </tbody>
    </table>

    <h2>Анализ уязвимостей при публикации в открытый доступ</h2>
    <p>
      Несмотря на простоту приложения, даже статический сайт имеет поверхность атаки
      при публичном размещении.
    </p>

    <h3>XSS (Cross-Site Scripting)</h3>
    <p>
      <strong>Риск:</strong> если в будущем в приложение добавится пользовательский ввод
      (например, поле для ввода текста, который отображается на странице), без санитизации
      данных злоумышленник сможет внедрить вредоносный скрипт.
    </p>
    <p>
      <strong>Пример:</strong> пользователь вводит{' '}
      <code>{'<script>document.cookie</script>'}</code> вместо текста – и скрипт выполняется
      в браузерах других посетителей.
    </p>
    <p>
      <strong>Защита:</strong> экранирование вывода, использование <code>textContent</code>{' '}
      вместо <code>innerHTML</code>, Content-Security-Policy (CSP) заголовки.
    </p>

    <h3>Clickjacking</h3>
    <p>
      <strong>Риск:</strong> приложение может быть встроено через <code>{'<iframe>'}</code> на
      вредоносном сайте, где поверх кнопок накладываются невидимые элементы для перехвата кликов.
    </p>
    <p>
      <strong>Защита:</strong> HTTP-заголовок <code>X-Frame-Options: DENY</code> или{' '}
      <code>{'Content-Security-Policy: frame-ancestors \'none\''}</code>.
    </p>

    <h3>Уязвимости хостинга и раздачи</h3>
    <p>
      <strong>Риск:</strong> при размещении на сервере некорректная
      конфигурация может привести к раскрытию служебных файлов (<code>.git/</code>,{' '}
      <code>package.json</code>, конфигурации CI/CD).
    </p>
    <p>
      <strong>Защита:</strong> запрет доступа к скрытым директориям в конфигурации
      веб-сервера, использование <code>.gitignore</code> и проверка того, что деплоится
      только <code>dist/</code> или <code>public/</code>.
    </p>

    <h3>Подмена зависимостей (Supply Chain Attack)</h3>
    <p>
      <strong>Риск:</strong> если в проект добавляются внешние библиотеки через CDN,
      злоумышленник может подменить содержимое CDN-ресурса.
    </p>
    <p>
      <strong>Защита:</strong> использование атрибута <code>integrity</code> при подключении внешних скриптов, фиксация версий зависимостей.
    </p>

    <h3>Отсутствие HTTPS</h3>
    <p>
      <strong>Риск:</strong> при размещении без TLS-сертификата трафик передается в открытом
      виде, что позволяет перехват или модификацию страницы.
    </p>
    <p>
      <strong>Защита:</strong> размещение через платформы с автоматическим HTTPS
      (GitHub Pages, Vercel) или настройка Let's Encrypt.
    </p>

    <h3>Раскрытие информации через исходный код</h3>
    <p>
      <strong>Риск:</strong> публичный репозиторий содержит полный исходный код. Для данного
      приложения это не критично, но в реальном проекте это может раскрыть внутреннюю логику,
      ключи API, адреса внутренних сервисов.
    </p>
    <p>
      <strong>Защита:</strong> хранение секретов в переменных окружения (<code>.env</code>),
      добавление <code>.env</code> в <code>.gitignore</code>, использование vault-сервисов
      для production-ключей.
    </p>

    <h2>Выводы</h2>
    <p>
      Даже минимальное приложение без серверной части имеет набор потенциальных уязвимостей,
      связанных с клиентской безопасностью, конфигурацией хостинга и цепочкой поставки
      зависимостей. Принцип DevSecOps предполагает учет этих рисков с первого коммита, а не
      только перед релизом – подход «shift-left security», рассмотренный в лекции.
    </p>

  </HwPage>
)
