import { read } from "./invite.js";

const RU = {
  contact: (from) => `${from} приглашает вас в Vamos`,
  someone: "Вас приглашают в Vamos",
  channel: (from, title) => (from ? `${from} зовёт вас в канал «${title}» в Vamos` : `Вас зовут в канал «${title}» в Vamos`),
  about: "Переписка, звонки и показ экрана напрямую между вашими устройствами.",
  open: "Открыть в Vamos",
  stuck: "Кнопка не сработала? Скопируйте ссылку и вставьте её в Vamos: «Добавить друга или канал».",
  copy: "Скопировать ссылку",
  copied: "Скопировано",
  missing: "Ещё нет Vamos? Попросите установщик у того, кто прислал ссылку. Он есть для Android, Mac и Windows.",
  damaged: "Ссылка повреждена",
  again: "Часть её могла потеряться по дороге. Попросите прислать приглашение ещё раз.",
  empty: "Здесь открываются приглашения. Перейдите по ссылке, которую вам прислали.",
};
const EN = {
  contact: (from) => `${from} invites you to Vamos`,
  someone: "You are invited to Vamos",
  channel: (from, title) => (from ? `${from} invites you to the channel “${title}” in Vamos` : `You are invited to the channel “${title}” in Vamos`),
  about: "Messages, calls and screen sharing straight between your devices.",
  open: "Open in Vamos",
  stuck: "The button did nothing? Copy the link and paste it into Vamos: “Add a friend or a channel”.",
  copy: "Copy the link",
  copied: "Copied",
  missing: "No Vamos yet? Ask whoever sent the link for the installer. There is one for Android, Mac and Windows.",
  damaged: "The link is damaged",
  again: "A part of it may have got lost on the way. Ask for the invite to be sent again.",
  empty: "Invites open here. Follow the link that you were sent.",
};
const russian = navigator.languages.some((l) => /^(ru|uk|be|kk)\b/i.test(l));
const say = russian ? RU : EN;
const at = (id) => document.getElementById(id);

/** Whoever makes an invite can write anything into it. */
const short = (name) => {
  const signs = [...name.replace(/[\p{C}\s]+/gu, " ").trim()];
  return signs.length > 60 ? signs.slice(0, 60).join("") + "…" : signs.join("");
};

function show() {
  // Messengers may add something after the link.
  const code = location.hash.slice(1).split(/[^A-Za-z0-9_-]/)[0];
  const invite = read(code);
  at("invite").hidden = !invite;
  if (!invite) {
    at("title").textContent = location.hash.length > 1 ? say.damaged : "Vamos";
    at("about").textContent = location.hash.length > 1 ? say.again : say.empty;
    return;
  }
  const from = short(invite.from);
  at("title").textContent =
    invite.kind === "channel" ? say.channel(from, short(invite.title)) : from ? say.contact(from) : say.someone;
  at("about").textContent = say.about;
  at("open").href = `vamos:${code}`;
  at("copy").onclick = async () => {
    const link = `${location.origin}/#${code}`;
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      // Browsers inside other apps may not allow it.
      return void prompt(say.copy, link);
    }
    at("copy").textContent = say.copied;
    setTimeout(() => (at("copy").textContent = say.copy), 2000);
  };
}

document.documentElement.lang = russian ? "ru" : "en";
for (const id of ["open", "stuck", "copy", "missing"]) at(id).textContent = say[id];
addEventListener("hashchange", show);
show();
