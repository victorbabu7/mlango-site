// Messagerie du site : visiteurs <-> page privée admin.html (Firebase)
(() => {
  const FB = "https://www.gstatic.com/firebasejs/10.12.2/";
  const T = {
    fr: { title: "Écrivez à Victor", hello: "Bonjour ! Laissez votre message et un moyen de vous recontacter.",
          name: "Votre nom", contact: "Téléphone ou e-mail", msg: "Votre message", send: "Envoyer",
          call: "Appeler", off: "La messagerie n'est pas disponible ici. Contactez-nous par WhatsApp, téléphone ou e-mail.",
          err: "Message non envoyé. Réessayez ou utilisez WhatsApp." },
    en: { title: "Write to Victor", hello: "Hello! Leave your message and a way to reach you.",
          name: "Your name", contact: "Phone or email", msg: "Your message", send: "Send",
          call: "Call", off: "Chat is not available here. Reach us by WhatsApp, phone or email.",
          err: "Message not sent. Try again or use WhatsApp." }
  };
  let box, db, uid, ready;

  const load = src => new Promise((ok, fail) => {
    const s = document.createElement("script");
    s.src = src; s.onload = ok; s.onerror = fail;
    document.head.append(s);
  });

  async function connect() {
    for (const f of ["firebase-app-compat.js", "firebase-auth-compat.js", "firebase-firestore-compat.js"]) await load(FB + f);
    await load("/__/firebase/init.js"); // fourni automatiquement par Firebase Hosting
    const auth = firebase.auth();
    const user = await new Promise(done => { const stop = auth.onAuthStateChanged(u => { stop(); done(u); }); });
    uid = (user || (await auth.signInAnonymously()).user).uid;
    db = firebase.firestore();
  }

  function bubble(kind, text) {
    const p = document.createElement("p");
    p.className = "msg " + kind;
    p.textContent = text;
    box.querySelector(".log").append(p);
    p.scrollIntoView({ block: "nearest" });
  }

  function build() {
    const t = T[document.documentElement.lang] || T.fr;
    box = document.createElement("div");
    box.className = "chat";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", t.title);
    box.innerHTML = `<header><span>${t.title}</span><button type="button" aria-label="X">×</button></header>
      <div class="ways"><a href="https://wa.me/254118912352" target="_blank" rel="noopener">WhatsApp</a>
      <a href="tel:+254118912352">${t.call}</a><a href="mailto:mwendangabab@gmail.com">E-mail</a></div>
      <div class="log" aria-live="polite"></div>
      <form><input name="name" maxlength="80" placeholder="${t.name}" aria-label="${t.name}" required>
      <input name="contact" maxlength="120" placeholder="${t.contact}" aria-label="${t.contact}" required>
      <textarea name="text" rows="2" maxlength="1000" placeholder="${t.msg}" aria-label="${t.msg}" required></textarea>
      <button class="send" type="submit" disabled>${t.send}</button></form>`;
    document.body.append(box);
    box.querySelector("header button").onclick = () => { box.hidden = true; };
    bubble("info", t.hello);

    const form = box.querySelector("form");
    const send = box.querySelector(".send");
    ready = connect().then(() => {
      send.disabled = false;
      const hello = box.querySelector(".info");
      db.collection("chats").doc(uid).collection("messages").orderBy("at").onSnapshot(snap => {
        box.querySelector(".log").replaceChildren(hello);
        snap.forEach(d => bubble(d.data().from === "admin" ? "admin" : "visitor", d.data().text));
      });
    }).catch(() => { bubble("info", t.off); form.hidden = true; });

    form.onsubmit = async event => {
      event.preventDefault();
      const text = form.text.value.trim();
      if (!text) return;
      send.disabled = true;
      try {
        await ready;
        const chat = db.collection("chats").doc(uid);
        const now = firebase.firestore.FieldValue.serverTimestamp();
        const batch = db.batch();
        batch.set(chat, { name: form.name.value.trim(), contact: form.contact.value.trim(), lastText: text, lastFrom: "visitor", updatedAt: now }, { merge: true });
        batch.set(chat.collection("messages").doc(), { from: "visitor", text, at: now });
        await batch.commit();
        form.text.value = "";
      } catch (e) {
        bubble("info", t.err);
      }
      send.disabled = false;
    };
  }

  const fab = document.querySelector(".fab");
  fab.setAttribute("aria-label", "Messagerie / Chat");
  fab.addEventListener("click", event => {
    event.preventDefault();
    if (box) box.hidden = !box.hidden; else build();
  });
})();
