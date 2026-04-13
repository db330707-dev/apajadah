const express = require("express");
const { Client, GatewayIntentBits } = require("discord.js");

const app = express();
app.use(express.json());

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

// ================= CONFIG =================
const TOKEN = process.env.TOKEN;
const GUILD_ID = process.env.GUILD_ID;

// ROLE
const ROLE_A = process.env.ROLE_A; // VIP
const ROLE_B = process.env.ROLE_B; // CHILL
const ROLE_C = process.env.ROLE_C; // bebas

// CHANNEL NOTIF
const CHANNEL_ID = process.env.CHANNEL_ID;

// ==========================================

let users = {}; // { saweriaName: discordId }

// LOGIN
client.login(TOKEN);

client.once("ready", () => {
  console.log(` Bot aktif: ${client.user.tag}`);
});

// COMMAND LINK
client.on("messageCreate", (msg) => {
  if (msg.content.startsWith("!link")) {
    const name = msg.content.split(" ")[1];
    if (!name) return msg.reply("Format: !link namasaweria");

    users[name.toLowerCase()] = msg.author.id;
    msg.reply(" Berhasil link! Sekarang bayar & isi note sesuai role ");
  }
});

// WEBHOOK SAWERIA
app.post("/webhook", async (req, res) => {
  try {
    const data = req.body;

    const saweriaName = data?.data?.donator?.name?.toLowerCase();
    const note = data?.data?.message?.toLowerCase();
    const amount = data?.data?.amount;

    if (!saweriaName) return res.send("Nama tidak ada");
    if (!note) return res.send("Note kosong");

    const discordId = users[saweriaName];
    if (!discordId) return res.send("User belum link");

    let roleToGive = null;
    let roleName = "";

    if (note.includes("vip")) {
      roleToGive = ROLE_A;
      roleName = "VIP";
    } else if (note.includes("chill")) {
      roleToGive = ROLE_B;
      roleName = "CHILL";
    } else if (note.includes("elite")) {
      roleToGive = ROLE_C;
      roleName = "ELITE";
    }

    if (!roleToGive) return res.send("Role tidak valid");

    const guild = await client.guilds.fetch(GUILD_ID);
    const member = await guild.members.fetch(discordId);

    await member.roles.add(roleToGive);

    //  KIRIM NOTIF KE CHANNEL
    const channel = await client.channels.fetch(CHANNEL_ID);
    if (channel) {
      channel.send(
        ` Pembayaran masuk!\n <@${discordId}>\n Rp${amount}\n Role: ${roleName}`
      );
    }

    console.log(` ${discordId} dapet role ${roleName}`);
    res.send("Success");
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
});

// SERVER
app.listen(3000, () => {
  console.log(" Server jalan di port 3000");
});