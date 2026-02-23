import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, doc, getDoc, updateDoc, collection, addDoc, getDocs } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "YOUR_KEY",
  authDomain: "YOUR_DOMAIN",
  projectId: "YOUR_PROJECT_ID"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

let currentUser = null;

window.login = async function() {
  const id = document.getElementById("contractorId").value;
  const pin = document.getElementById("pin").value;

  const userRef = doc(db, "users", id);
  const userSnap = await getDoc(userRef);

  if (userSnap.exists() && userSnap.data().pin === pin) {
    currentUser = userSnap.data();
    document.getElementById("loginCard").classList.add("hidden");
    document.getElementById("dashboard").classList.remove("hidden");
    document.getElementById("welcome").innerText = `Logged in as ${currentUser.name}`;

    if (currentUser.role === "manager") {
      document.getElementById("adminBtn").classList.remove("hidden");
    }
  } else {
    document.getElementById("loginError").innerText = "Invalid ID or PIN";
  }
};

window.logout = function() {
  location.reload();
};

window.showPage = async function(page) {
  const content = document.getElementById("content");
  content.innerHTML = "";

  if (page === "inventory") {
    const querySnapshot = await getDocs(collection(db, "inventory"));
    querySnapshot.forEach((doc) => {
      const item = doc.data();
      content.innerHTML += `<p>${item.name} - ${item.quantity} in stock</p>`;
    });
  }

  if (page === "take") {
    content.innerHTML = `
      <h3>Take Materials</h3>
      <input id="itemId" placeholder="Item ID">
      <input id="qty" type="number" placeholder="Quantity">
      <input id="job" placeholder="Job Number">
      <button onclick="takeMaterial()">Submit</button>
    `;
  }
};

window.takeMaterial = async function() {
  const itemId = document.getElementById("itemId").value;
  const qty = parseInt(document.getElementById("qty").value);

  const itemRef = doc(db, "inventory", itemId);
  const itemSnap = await getDoc(itemRef);

  if (itemSnap.exists()) {
    const newQty = itemSnap.data().quantity - qty;
    await updateDoc(itemRef, { quantity: newQty });

    await addDoc(collection(db, "transactions"), {
      user: currentUser.name,
      item: itemId,
      quantity: -qty,
      timestamp: new Date()
    });

    alert("Inventory Updated");
  }
};
