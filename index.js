require("dotenv").config();
const { Client, GatewayIntentBits } = require("discord.js");
const fs = require("fs");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

const introChannelId = process.env.CHANNEL_ID;
let userIntroMap = new Set();

// Load cache from file (optional persistence)
try {
  const data = fs.readFileSync("database.json", "utf-8");
  userIntroMap = new Set(JSON.parse(data));
} catch (err) {
  console.log("No existing database found. Starting fresh.");
}

client.on("ready", () => {
  console.log(`🤖 Logged in as ${client.user.tag}`);
});

// client.on("messageCreate", async (message) => {
//   if (message.content === "!dmtest") {
//     try {
//       await message.author.send("✅ DM test successful.");
//       message.reply("Check your DMs!");
//     } catch (err) {
//       console.log("❌ DM test failed:", err.message);
//       message.reply("Couldn't send you a DM. Check your privacy settings.");
//     }
//   }
// });

client.on("messageCreate", async (message) => {
  // Ignore bots
  if (message.author.bot) return;

  // Only act in #introductions
  if (message.channel.id !== introChannelId) return;

  const userId = message.author.id;

  if (userIntroMap.has(userId)) {
    try {
      await message.delete();
      await message.author.send(
        "⚠️ You’ve already introduced yourself in #introductions. Please edit your original message."
      );
    } catch (err) {
      console.error(
        `❌ Failed to delete or DM ${message.author.tag}: ${err.message}`
      );
    }
      
  } else {
    userIntroMap.add(userId);
    saveUserData(); // Save the updated map
  }
});

function saveUserData() {
  fs.writeFileSync("database.json", JSON.stringify([...userIntroMap]), "utf-8");
}

client.login(process.env.TOKEN);
