import "dotenv/config";
import { REST, Routes } from "discord.js";
import * as play from "./commands/play";
import * as pause from "./commands/pause";
import * as resume from "./commands/resume";
import * as stop from "./commands/stop";
import * as skip from "./commands/skip";
import * as queue from "./commands/queue";
import * as clear from "./commands/clear";
import * as volume from "./commands/volume";
import * as nowplaying from "./commands/nowplaying";

const commands = [
  play.data.toJSON(),
  pause.data.toJSON(),
  resume.data.toJSON(),
  stop.data.toJSON(),
  skip.data.toJSON(),
  queue.data.toJSON(),
  clear.data.toJSON(),
  volume.data.toJSON(),
  nowplaying.data.toJSON(),
];

const rest = new REST().setToken(process.env.DISCORD_TOKEN!);

(async () => {
  try {
    console.log(`🔄 Реєстрація ${commands.length} slash-команд...`);

    const guildId = process.env.GUILD_ID;
    const clientId = process.env.CLIENT_ID!;

    if (guildId) {
      await rest.put(Routes.applicationGuildCommands(clientId, guildId), {
        body: commands,
      });
      console.log(`✅ Команди зареєстровано для сервера (GUILD_ID: ${guildId})`);
    } else {
      await rest.put(Routes.applicationCommands(clientId), {
        body: commands,
      });
      console.log("✅ Глобальні команди зареєстровано (може зайняти до 1 години)");
    }
  } catch (error) {
    console.error("❌ Помилка реєстрації команд:", error);
    process.exit(1);
  }
})();
