const $ = id => document.getElementById(id);
const auth = firebase.auth();
const db = firebase.firestore();
let current = null, stopChats = null, stopMessages = null, firstLoad = true;

$("login").addEventListener("submit", async event => {
  event.preventDefault();
  $("error").textContent = "";
  try { await auth.signInWithEmailAndPassword($("email").value, $("password").value); }
  catch (e) { $("error").textContent = "Connexion refusée. Vérifiez l'e-mail et le mot de passe."; }
});
$("logout").onclick = () => auth.signOut().then(() => location.reload());
$("notify").onclick = () => window.Notification && Notification.requestPermission();

auth.onAuthStateChanged(user => {
  const ok = user && !user.isAnonymous;
  $("login").hidden = ok; $("app").hidden = !ok; $("bar").hidden = !ok;
  if (stopChats) stopChats();
  if (!ok) return;
  stopChats = db.collection("chats").orderBy("updatedAt", "desc").limit(100).onSnapshot(showChats, () => {
    $("who").textContent = "Accès refusé : ajoutez votre UID " + user.uid + " dans la collection admins.";
  });
});

function showChats(snap) {
  $("list").replaceChildren(...snap.docs.map(doc => {
    const c = doc.data();
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-current", doc.id === current);
    b.textContent = `${c.name} · ${c.contact}\n${c.lastText.slice(0, 60)}`;
    b.style.whiteSpace = "pre-line";
    b.onclick = () => open(doc.id, c, b);
    return b;
  }));
  if (!firstLoad && window.Notification && Notification.permission === "granted" &&
      snap.docChanges().some(ch => ch.type !== "removed" && !ch.doc.metadata.hasPendingWrites && ch.doc.data().lastFrom !== "admin")) {
    new Notification("Nouveau message sur Mlango");
  }
  firstLoad = false;
}

function open(id, chat, button) {
  current = id;
  [...$("list").children].forEach(b => b.setAttribute("aria-current", b === button));
  $("who").textContent = `${chat.name} · ${chat.contact}`;
  if (stopMessages) stopMessages();
  stopMessages = db.collection("chats").doc(id).collection("messages").orderBy("at").onSnapshot(snap => {
    $("log").replaceChildren(...snap.docs.map(d => {
      const p = document.createElement("p");
      p.className = d.data().from;
      p.textContent = d.data().text;
      return p;
    }));
    $("log").scrollTop = $("log").scrollHeight;
  });
}

$("reply").addEventListener("submit", async event => {
  event.preventDefault();
  const text = $("text").value.trim();
  if (!current || !text) return;
  const chat = db.collection("chats").doc(current);
  const now = firebase.firestore.FieldValue.serverTimestamp();
  const batch = db.batch();
  batch.set(chat.collection("messages").doc(), { from: "admin", text, at: now });
  batch.set(chat, { lastText: text, lastFrom: "admin", updatedAt: now }, { merge: true });
  try { await batch.commit(); $("text").value = ""; }
  catch (e) { alert("Réponse non envoyée."); }
});
