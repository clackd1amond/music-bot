# 🎵 Discord Music Bot

Discord-бот для відтворення музики з YouTube, включаючи стріми та плейлисти. Написаний на Node.js + TypeScript.

## Можливості

- ▶️ Відтворення треків з YouTube (відео, стріми, Shorts)
- 📋 Підтримка плейлистів — всі відео автоматично додаються в чергу
- 🔍 Пошук по назві (не обов'язково вставляти посилання)
- ⏸️ Пауза / відновлення
- ⏭️ Пропуск треку
- ⏹️ Зупинка та очищення черги
- 📋 Перегляд черги з пагінацією
- 🔊 Регулювання гучності (0–200%)
- 🎵 Перегляд поточного треку
- 📢 Красиві embed-сповіщення з емодзі для всіх дій

## Команди

| Команда                       | Опис                         |
| ----------------------------- | ---------------------------- |
| `/play <запит або посилання>` | Відтворити трек або плейлист |
| `/pause`                      | Поставити на паузу           |
| `/resume`                     | Продовжити відтворення       |
| `/stop`                       | Зупинити та очистити чергу   |
| `/skip`                       | Пропустити поточний трек     |
| `/queue [сторінка]`           | Показати чергу               |
| `/clear`                      | Очистити чергу               |
| `/volume <0-200>`             | Змінити гучність             |
| `/nowplaying`                 | Показати поточний трек       |

## Встановлення

### 1. Вимоги

- Node.js 18+
- [yt-dlp](https://github.com/yt-dlp/yt-dlp) встановлений і доступний у PATH
- FFmpeg встановлений і доступний у PATH

**macOS:**

```bash
brew install yt-dlp ffmpeg
```

**Linux (Ubuntu/Debian):**

```bash
sudo apt install ffmpeg
pip install yt-dlp
```

**Windows:**

Встанови [Chocolatey](https://chocolatey.org/install) (якщо ще не встановлено), потім у PowerShell від імені адміністратора:

```powershell
choco install ffmpeg yt-dlp
```

Або вручну:

- **FFmpeg**: завантаж з [ffmpeg.org](https://ffmpeg.org/download.html), розпакуй і додай папку `bin` до змінної середовища `PATH`
- **yt-dlp**: завантаж `yt-dlp.exe` з [GitHub Releases](https://github.com/yt-dlp/yt-dlp/releases) і помісти у папку, що є в `PATH` (наприклад `C:\Windows\System32`)

### 2. Встановлення Bun

**macOS / Linux:**

```bash
curl -fsSL https://bun.sh/install | bash
```

**Windows** (PowerShell від імені адміністратора):

```powershell
powershell -c "irm bun.sh/install.ps1 | iex"
```

### 3. Клонування та встановлення залежностей

```bash
git clone <repo>
cd music-bot
bun install
```

### 4. Налаштування

Скопіюй `.env.example` у `.env` та заповни:

**macOS / Linux:**

```bash
cp .env.example .env
```

**Windows (PowerShell):**

```powershell
Copy-Item .env.example .env
```

```env
DISCORD_TOKEN=your_discord_bot_token_here
CLIENT_ID=your_discord_application_client_id_here
GUILD_ID=your_discord_server_id_here
```

- `DISCORD_TOKEN` — токен бота з [Discord Developer Portal](https://discord.com/developers/applications)
- `CLIENT_ID` — Application ID з Developer Portal
- `GUILD_ID` — ID твого Discord-сервера (для швидкої реєстрації команд на конкретному сервері)

### 5. Реєстрація slash-команд

```bash
bun run deploy
```

### 6. Запуск

**Режим розробки:**

```bash
bun run dev
```

**Production (після збірки):**

```bash
bun run build
bun start
```

## Необхідні права бота

При додаванні бота на сервер потрібні такі права (Scopes):

- `bot`
- `applications.commands`

Права бота (Bot Permissions):

- `Connect` — підключення до голосових каналів
- `Speak` — відтворення аудіо
- `Send Messages` — надсилання повідомлень
- `Embed Links` — вбудовані повідомлення
- `Read Message History`

## Структура проєкту

```
src/
├── index.ts              # Точка входу, Discord клієнт
├── deploy-commands.ts    # Реєстрація slash-команд
├── types.ts              # TypeScript типи
├── MusicQueue.ts         # Менеджер черги та аудіо
├── youtube.ts            # Інтеграція з yt-dlp та ytpl
├── embeds.ts             # Discord embed-повідомлення
└── commands/
    ├── play.ts
    ├── pause.ts
    ├── resume.ts
    ├── stop.ts
    ├── skip.ts
    ├── queue.ts
    ├── clear.ts
    ├── volume.ts
    └── nowplaying.ts
```
