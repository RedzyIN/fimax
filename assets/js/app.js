const movieStore = new DynamicArray(JSON.parse(localStorage.getItem("fimax_movies")) || seedMovies);
const foodStore = new DynamicArray(JSON.parse(localStorage.getItem("fimax_foods")) || seedFoods);
const cinemaStore = new DynamicArray(seedCinemas);
const activityStack = new Stack();
const paymentQueue = new Queue();
const cinemaLinkedList = new LinkedList();
let userTickets = JSON.parse(localStorage.getItem("fimax_tickets")) || [];

cinemaStore.getAll().forEach(cinema => cinemaLinkedList.append(cinema));

function upgradeMovieDataFromSeed() {
  const storedMovies = movieStore.getAll();
  const storedIds = new Set(storedMovies.map(movie => movie.id));
  const storedTitles = new Set(storedMovies.map(movie => movie.title.toLowerCase()));

  seedMovies.forEach(seed => {
    const existingById = storedMovies.find(movie => movie.id === seed.id);
    const existingByTitle = storedMovies.find(movie => movie.title.toLowerCase() === seed.title.toLowerCase());

    if (existingById) {
      movieStore.update(existingById.id, {
        poster: seed.poster,
        title: seed.title,
        genre: existingById.genre || seed.genre,
        duration: existingById.duration || seed.duration,
        rating: existingById.rating || seed.rating,
        price: existingById.price || seed.price,
        synopsis: existingById.synopsis || seed.synopsis,
        schedules: existingById.schedules?.length ? existingById.schedules : seed.schedules
      });
      return;
    }

    if (existingByTitle) {
      movieStore.update(existingByTitle.id, {
        poster: seed.poster,
        genre: existingByTitle.genre || seed.genre,
        duration: existingByTitle.duration || seed.duration,
        rating: existingByTitle.rating || seed.rating,
        price: existingByTitle.price || seed.price,
        synopsis: existingByTitle.synopsis || seed.synopsis,
        schedules: existingByTitle.schedules?.length ? existingByTitle.schedules : seed.schedules
      });
      return;
    }

    if (!storedIds.has(seed.id) && !storedTitles.has(seed.title.toLowerCase())) {
      movieStore.add(seed);
      storedIds.add(seed.id);
      storedTitles.add(seed.title.toLowerCase());
    }
  });

  saveLocalData();
}

upgradeMovieDataFromSeed();

let authMode = "signin";
let currentUser = JSON.parse(localStorage.getItem("fimax_user")) || null;
let activeCinemaId = null;
let editingType = null;
let editingId = null;

const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);

function saveLocalData() {
  localStorage.setItem("fimax_movies", JSON.stringify(movieStore.getAll()));
  localStorage.setItem("fimax_foods", JSON.stringify(foodStore.getAll()));
  localStorage.setItem("fimax_tickets", JSON.stringify(userTickets));
}

function rupiah(number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(number);
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  setTimeout(() => toast.classList.add("hidden"), 2600);
}

function showPage(id) {
  $$(".page").forEach(page => page.classList.remove("active"));
  $(`#page${id[0].toUpperCase() + id.slice(1)}`).classList.add("active");

  $$(".nav-link").forEach(link => {
    link.classList.toggle("active", link.dataset.nav === id);
  });

  activityStack.push(`Membuka halaman ${id}`);
  renderAccount();
  renderSchedule();
}

function showMainApp() {
  $("#landingPage").classList.add("hidden");
  $("#authPage").classList.add("hidden");
  $("#mainApp").classList.remove("hidden");
  renderAll();
}

function showAuth(mode) {
  authMode = mode;
  $("#landingPage").classList.add("hidden");
  $("#mainApp").classList.add("hidden");
  $("#authPage").classList.remove("hidden");

  const isSignup = mode === "signup";
  $("#authTitle").textContent = isSignup ? "Sign up" : "Sign in";
  $("#authSubmit").textContent = isSignup ? "Create account" : "Sign in";
  $("#emailGroup").style.display = isSignup ? "block" : "block";
  $("#passwordGroup").style.display = isSignup ? "block" : "none";
  $("#authSwitchText").innerHTML = isSignup
    ? 'Sudah memiliki akun? <button type="button" id="switchAuth">Sign in</button>'
    : 'Belum memiliki akun? <button type="button" id="switchAuth">Sign up</button>';

  $("#switchAuth").addEventListener("click", () => showAuth(isSignup ? "signin" : "signup"));
}

function renderAll() {
  renderNowPlaying();
  renderMovies();
  renderCinemas();
  renderFoods();
  renderAccount();
}

function makePoster(title, poster = "") {
  if (poster) {
    return `<div class="poster poster-image"><img src="${poster}" alt="Poster ${title}" onerror="this.closest('.poster').classList.remove('poster-image'); this.closest('.poster').innerHTML='<div class=&quot;poster-title&quot;>${title}</div>';"></div>`;
  }
  return `<div class="poster"><div class="poster-title">${title}</div></div>`;
}

function movieCard(movie, compact = false) {
  return `
    <article class="movie-card">
      ${makePoster(movie.title, movie.poster)}
      <div class="movie-info">
        <h4>${movie.title}</h4>
        <div class="meta">
          <span>${movie.genre}</span>
          <span>${movie.duration} menit</span>
          <span>⭐ ${movie.rating}</span>
        </div>
        <div class="card-actions">
          <button class="icon-btn red" data-detail-movie="${movie.id}">Pesan</button>
          ${compact ? "" : `<button class="icon-btn" data-edit-movie="${movie.id}">Edit</button>
          <button class="icon-btn" data-delete-movie="${movie.id}">Hapus</button>`}
        </div>
      </div>
    </article>
  `;
}

function renderNowPlaying() {
  $("#nowPlayingList").innerHTML = movieStore.getAll().slice(0, 6).map(movie => movieCard(movie, true)).join("");
}

function renderMovies(list = movieStore.getAll()) {
  $("#movieGrid").innerHTML = list.map(movie => movieCard(movie)).join("");
}

function renderCinemas() {
  const cinemas = cinemaLinkedList.toArray();
  $("#cinemaList").innerHTML = cinemas.map(cinema => `
    <button class="cinema-btn ${cinema.id === activeCinemaId ? "active" : ""}" data-cinema="${cinema.id}">
      ${cinema.name}
    </button>
  `).join("");

  if (!activeCinemaId && cinemas.length) {
    selectCinema(cinemas[0].id);
  }
}

function selectCinema(id) {
  activeCinemaId = id;
  const cinema = cinemaStore.findById(id);
  $("#selectedCinemaTitle").textContent = cinema.name;
  $("#selectedCinemaAddress").textContent = cinema.address;
  const movies = movieStore.getAll().filter(movie => cinema.movieIds.includes(movie.id));
  $("#cinemaMovieGrid").innerHTML = movies.map(movie => movieCard(movie, true)).join("");
  $$(".cinema-btn").forEach(button => button.classList.toggle("active", button.dataset.cinema === id));
  activityStack.push(`Melihat jadwal di ${cinema.name}`);
  renderAccount();
}

function foodCard(food) {
  return `
    <article class="food-card">
      <div class="food-image">${food.emoji}</div>
      <div class="food-info">
        <h4>${food.name}</h4>
        <div class="meta">
          <span>${food.category}</span>
          <span>Stok ${food.stock}</span>
          <span>${rupiah(food.price)}</span>
        </div>
        <div class="card-actions">
          <button class="icon-btn red" data-buy-food="${food.id}">Beli</button>
          <button class="icon-btn" data-edit-food="${food.id}">Edit</button>
          <button class="icon-btn" data-delete-food="${food.id}">Hapus</button>
        </div>
      </div>
    </article>
  `;
}

function renderFoods(list = foodStore.getAll()) {
  $("#foodGrid").innerHTML = list.map(foodCard).join("");
}

function renderAccount() {
  $("#accountUsername").textContent = currentUser?.username || "guest";
  $("#accountEmail").textContent = currentUser?.email || "guest@fimax.id";

  $("#historyStackList").innerHTML = activityStack.toArray().slice(0, 8).map(item => `<li>${item}</li>`).join("") || "<li>Belum ada riwayat.</li>";
  $("#paymentQueueList").innerHTML = paymentQueue.toArray().slice(0, 8).map(item => `<li>${item}</li>`).join("") || "<li>Belum ada antrean pembayaran.</li>";
}

function openMovieDetail(id) {
  const movie = movieStore.findById(id);
  if (!movie) return;

  const schedules = movie.schedules.map((time, index) => `
    <label class="radio-chip">
      <input type="radio" name="schedule" value="${time}" ${index === 0 ? "checked" : ""}> ${time}
    </label>
  `).join("");

  $("#detailContent").innerHTML = `
    <div class="detail-grid">
      ${makePoster(movie.title, movie.poster)}
      <div>
        <p><strong>Judul Film:</strong> ${movie.title}</p>
        <p><strong>Sinopsis:</strong> ${movie.synopsis}</p>
        <p><strong>Genre:</strong> ${movie.genre} • <strong>Durasi:</strong> ${movie.duration} menit • <strong>Rating:</strong> ⭐ ${movie.rating}</p>
        <p><strong>Harga Tiket:</strong> ${rupiah(movie.price)}</p>

        <p><strong>Bioskop:</strong></p>
        <div class="cinema-brand-row">
          <span class="cinema-logo">CGV</span>
          <span class="cinema-logo">XXI</span>
          <span class="cinema-logo">Cinépolis</span>
        </div>

        <p><strong>Jadwal Tayang:</strong></p>
        <div class="schedule-row">${schedules}</div>

        <div class="payment-box">
          <label>Jumlah Tiket</label>
          <input id="ticketAmount" type="number" min="1" max="10" value="1">
          <label>Metode Pembayaran</label>
          <select id="paymentMethod">
            <option>DANA</option>
            <option>OVO</option>
            <option>GoPay</option>
            <option>Transfer Bank</option>
          </select>
          <button class="btn btn-red" data-pay-ticket="${movie.id}">Ke Pembayaran</button>
        </div>
      </div>
    </div>
  `;
  $("#detailModal").classList.remove("hidden");
  activityStack.push(`Melihat detail film ${movie.title}`);
  renderAccount();
}

function openCrud(type, id = null) {
  editingType = type;
  editingId = id;
  const isMovie = type === "movie";
  const data = id ? (isMovie ? movieStore.findById(id) : foodStore.findById(id)) : null;

  $("#crudTitle").textContent = `${id ? "Edit" : "Tambah"} ${isMovie ? "Film" : "Menu Makanan"}`;
  $("#crudFields").innerHTML = isMovie ? `
    <div class="form-group"><label>Judul Film</label><input name="title" required value="${data?.title || ""}"></div>
    <div class="form-group"><label>Genre</label><input name="genre" required value="${data?.genre || ""}"></div>
    <div class="form-group"><label>Durasi</label><input name="duration" type="number" required value="${data?.duration || 100}"></div>
    <div class="form-group"><label>Rating</label><input name="rating" type="number" step="0.1" min="0" max="10" required value="${data?.rating || 8}"></div>
    <div class="form-group"><label>Harga Tiket</label><input name="price" type="number" required value="${data?.price || 40000}"></div>
    <div class="form-group"><label>Sinopsis</label><input name="synopsis" required value="${data?.synopsis || ""}"></div>
    <div class="form-group"><label>Path Cover Poster</label><input name="poster" value="${data?.poster || ""}" placeholder="assets/img/nama-poster.png"></div>
    <div class="form-group"><label>Jadwal, pisahkan koma</label><input name="schedules" required value="${data?.schedules?.join(", ") || "13:00, 16:00, 19:00"}"></div>
  ` : `
    <div class="form-group"><label>Nama Menu</label><input name="name" required value="${data?.name || ""}"></div>
    <div class="form-group"><label>Kategori</label><input name="category" required value="${data?.category || ""}"></div>
    <div class="form-group"><label>Harga</label><input name="price" type="number" required value="${data?.price || 20000}"></div>
    <div class="form-group"><label>Emoji / Ikon</label><input name="emoji" required value="${data?.emoji || "🍿"}"></div>
    <div class="form-group"><label>Stok</label><input name="stock" type="number" required value="${data?.stock || 10}"></div>
  `;

  $("#crudModal").classList.remove("hidden");
}

function handleCrudSubmit(event) {
  event.preventDefault();
  const form = new FormData(event.target);
  const isMovie = editingType === "movie";

  if (isMovie) {
    const payload = {
      id: editingId || `m${Date.now()}`,
      title: form.get("title").trim(),
      genre: form.get("genre").trim(),
      duration: Number(form.get("duration")),
      rating: Number(form.get("rating")),
      price: Number(form.get("price")),
      poster: form.get("poster").trim(),
      synopsis: form.get("synopsis").trim(),
      schedules: form.get("schedules").split(",").map(item => item.trim()).filter(Boolean)
    };
    editingId ? movieStore.update(editingId, payload) : movieStore.add(payload);
    activityStack.push(`${editingId ? "Mengedit" : "Menambah"} film ${payload.title}`);
  } else {
    const payload = {
      id: editingId || `f${Date.now()}`,
      name: form.get("name").trim(),
      category: form.get("category").trim(),
      price: Number(form.get("price")),
      emoji: form.get("emoji").trim(),
      stock: Number(form.get("stock"))
    };
    editingId ? foodStore.update(editingId, payload) : foodStore.add(payload);
    activityStack.push(`${editingId ? "Mengedit" : "Menambah"} menu ${payload.name}`);
  }

  saveLocalData();
  $("#crudModal").classList.add("hidden");
  renderAll();
  showToast("Data berhasil disimpan.");
}

function deleteMovie(id) {
  const movie = movieStore.findById(id);
  if (!movie || !confirm(`Hapus film "${movie.title}"?`)) return;
  movieStore.deleteById(id);
  activityStack.push(`Menghapus film ${movie.title}`);
  saveLocalData();
  renderAll();
  showToast("Film berhasil dihapus.");
}

function deleteFood(id) {
  const food = foodStore.findById(id);
  if (!food || !confirm(`Hapus menu "${food.name}"?`)) return;
  foodStore.deleteById(id);
  activityStack.push(`Menghapus menu ${food.name}`);
  saveLocalData();
  renderAll();
  showToast("Menu berhasil dihapus.");
}

function processTicketPayment(id) {
  const movie = movieStore.findById(id);
  const amount = Number($("#ticketAmount").value);
  const schedule = document.querySelector("input[name='schedule']:checked")?.value;
  const method = $("#paymentMethod").value;
  const total = amount * movie.price;

  $("#detailModal").classList.add("hidden");
  openPaymentQr(movie, amount, schedule, method, total);
}

function buyFood(id) {
  const food = foodStore.findById(id);
  if (!food || food.stock <= 0) {
    showToast("Stok habis.");
    return;
  }
  foodStore.update(id, { stock: food.stock - 1 });
  paymentQueue.enqueue(`${food.name} - ${rupiah(food.price)}`);
  activityStack.push(`Membeli ${food.name}`);
  saveLocalData();
  renderFoods();
  renderAccount();
  showToast("Makanan masuk ke antrean pembayaran.");
}

function searchGlobal(keyword) {
  if (!keyword.trim()) {
    renderMovies();
    renderFoods();
    return;
  }

  const movies = linearSearch(movieStore.getAll(), keyword);
  const foods = linearSearch(foodStore.getAll(), keyword);

  renderMovies(movies);
  renderFoods(foods);

  const bst = new BinarySearchTree();
  movieStore.getAll().forEach(movie => bst.insert(movie));
  const bstResult = bst.search(keyword);
  if (bstResult) {
    activityStack.push(`BST menemukan film: ${bstResult.title}`);
  }
}


function decodeJwtPayload(token) {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(decodeURIComponent(atob(payload).split("").map(char => {
      return "%" + ("00" + char.charCodeAt(0).toString(16)).slice(-2);
    }).join("")));
  } catch (error) {
    return null;
  }
}

function handleGoogleCredential(response) {
  const profile = decodeJwtPayload(response.credential);
  if (!profile) {
    showToast("Login Google gagal dibaca.");
    return;
  }

  currentUser = {
    username: profile.name || profile.email || "Google User",
    email: profile.email || "google-user@fimax.id",
    picture: profile.picture || ""
  };

  localStorage.setItem("fimax_user", JSON.stringify(currentUser));
  activityStack.push(`Login Google sebagai ${currentUser.username}`);
  showMainApp();
}

function initGoogleLogin() {
  const clientId = window.FIMAX_CONFIG?.GOOGLE_CLIENT_ID;
  const buttonWrap = $("#googleButtonWrap");

  if (!buttonWrap || !window.google || !clientId || clientId.includes("YOUR_GOOGLE_CLIENT_ID")) return;

  google.accounts.id.initialize({
    client_id: clientId,
    callback: handleGoogleCredential
  });

  google.accounts.id.renderButton(buttonWrap, {
    theme: "outline",
    size: "large",
    text: "signin_with",
    shape: "pill"
  });
}

function demoGoogleLogin() {
  const clientId = window.FIMAX_CONFIG?.GOOGLE_CLIENT_ID || "";
  if (!clientId || clientId.includes("YOUR_GOOGLE_CLIENT_ID")) {
    showToast("Isi GOOGLE_CLIENT_ID dulu agar login Google benar-benar aktif.");
    return;
  }
  if (window.google) {
    google.accounts.id.prompt();
  }
}

function buildQrUrl(text) {
  return `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(text)}`;
}

function createTicketCode() {
  const random = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `FMX-${Date.now().toString().slice(-6)}-${random}`;
}

function openPaymentQr(movie, amount, schedule, method, total) {
  const ticketCode = createTicketCode();
  const paymentPayload = {
    code: ticketCode,
    user: currentUser?.username || "Guest",
    email: currentUser?.email || "guest@fimax.id",
    movie: movie.title,
    amount,
    schedule,
    method,
    total,
    createdAt: new Date().toLocaleString("id-ID")
  };

  const qrText = JSON.stringify(paymentPayload);
  $("#paymentContent").innerHTML = `
    <h2>Pembayaran QR</h2>
    <div class="qr-payment-grid">
      <div class="qr-box">
        <img src="${buildQrUrl(qrText)}" alt="QR Pembayaran">
        <p><strong>Scan QR untuk pembayaran</strong></p>
        <small>Kode: ${ticketCode}</small>
      </div>
      <div class="payment-summary">
        <h3>Ringkasan Pembayaran</h3>
        <table>
          <tr><td>Film</td><td>${movie.title}</td></tr>
          <tr><td>Jadwal</td><td>${schedule}</td></tr>
          <tr><td>Jumlah</td><td>${amount} tiket</td></tr>
          <tr><td>Metode</td><td>${method}</td></tr>
          <tr><td>Total</td><td>${rupiah(total)}</td></tr>
        </table>
        <button class="btn btn-red" data-confirm-payment='${encodeURIComponent(JSON.stringify(paymentPayload))}'>Konfirmasi Pembayaran</button>
      </div>
    </div>
  `;

  $("#paymentModal").classList.remove("hidden");
}

function confirmPayment(encodedPayload) {
  const payload = JSON.parse(decodeURIComponent(encodedPayload));
  const ticket = {
    id: payload.code,
    movie: payload.movie,
    user: payload.user,
    email: payload.email,
    schedule: payload.schedule,
    amount: payload.amount,
    method: payload.method,
    total: payload.total,
    createdAt: payload.createdAt,
    status: "LUNAS"
  };

  userTickets.push(ticket);
  saveLocalData();
  paymentQueue.enqueue(`${ticket.movie} - ${ticket.amount} tiket - ${ticket.schedule} - ${rupiah(ticket.total)} - LUNAS`);
  activityStack.push(`Pembayaran berhasil untuk ${ticket.movie}`);
  renderSchedule();
  renderAccount();

  $("#paymentContent").innerHTML = receiptTemplate(ticket);
  showToast("Pembayaran berhasil. Bukti pembayaran siap dicetak.");
}

function receiptTemplate(ticket) {
  return `
    <div class="receipt-box">
      <div class="receipt-header">
        <div>
          <div class="receipt-brand">FIMAX.ID</div>
          <strong>Bukti Pembayaran Tiket Bioskop</strong>
        </div>
        <div>
          <div class="receipt-status">${ticket.status}</div>
          <small>${ticket.createdAt}</small>
        </div>
      </div>
      <table class="receipt-table" style="width:100%;border-collapse:collapse">
        <tr><td>Kode Tiket</td><td><strong>${ticket.id}</strong></td></tr>
        <tr><td>Nama</td><td>${ticket.user}</td></tr>
        <tr><td>Email</td><td>${ticket.email}</td></tr>
        <tr><td>Film</td><td>${ticket.movie}</td></tr>
        <tr><td>Jadwal</td><td>${ticket.schedule}</td></tr>
        <tr><td>Jumlah Tiket</td><td>${ticket.amount}</td></tr>
        <tr><td>Metode Pembayaran</td><td>${ticket.method}</td></tr>
        <tr><td>Total</td><td><strong>${rupiah(ticket.total)}</strong></td></tr>
      </table>
      <p style="margin-top:20px">Tunjukkan bukti ini saat masuk bioskop. Terima kasih sudah menggunakan FIMAX.ID.</p>
      <button class="btn btn-red" onclick="window.print()">Cetak Bukti Pembayaran</button>
    </div>
  `;
}

function renderSchedule() {
  const wrap = $("#userScheduleList");
  if (!wrap) return;

  if (!userTickets.length) {
    wrap.innerHTML = `
      <div class="ticket-card">
        <h3>Belum ada jadwal film.</h3>
        <p>Pesan tiket dan selesaikan pembayaran QR untuk membuat jadwal otomatis.</p>
      </div>
    `;
    return;
  }

  wrap.innerHTML = userTickets.map(ticket => `
    <article class="ticket-card">
      <h3>${ticket.movie}</h3>
      <p><strong>Nama:</strong> ${ticket.user}</p>
      <p><strong>Jadwal:</strong> ${ticket.schedule}</p>
      <p><strong>Jumlah:</strong> ${ticket.amount} tiket</p>
      <p><strong>Status:</strong> ${ticket.status}</p>
      <p><strong>Total:</strong> ${rupiah(ticket.total)}</p>
      <span class="ticket-code">${ticket.id}</span>
      <button class="btn btn-red btn-small" onclick='$("#paymentContent").innerHTML = receiptTemplate(${JSON.stringify(ticket)}); $("#paymentModal").classList.remove("hidden");'>Lihat / Cetak Bukti</button>
    </article>
  `).join("");
}


document.addEventListener("click", event => {
  const target = event.target;

  if (target.matches("[data-open-auth]")) showAuth(target.dataset.openAuth);
  if (target.matches("#backToLanding")) {
    $("#authPage").classList.add("hidden");
    $("#landingPage").classList.remove("hidden");
  }

  if (target.matches("[data-nav]")) showPage(target.dataset.nav);
  if (target.matches("[data-cinema]")) selectCinema(target.dataset.cinema);

  if (target.matches("[data-detail-movie]")) openMovieDetail(target.dataset.detailMovie);
  if (target.matches("[data-edit-movie]")) openCrud("movie", target.dataset.editMovie);
  if (target.matches("[data-delete-movie]")) deleteMovie(target.dataset.deleteMovie);

  if (target.matches("[data-buy-food]")) buyFood(target.dataset.buyFood);
  if (target.matches("[data-edit-food]")) openCrud("food", target.dataset.editFood);
  if (target.matches("[data-delete-food]")) deleteFood(target.dataset.deleteFood);

  if (target.matches("#openMovieForm")) openCrud("movie");
  if (target.matches("#openFoodForm")) openCrud("food");

  if (target.matches("[data-close-modal]")) $("#detailModal").classList.add("hidden");
  if (target.matches("[data-close-crud]")) $("#crudModal").classList.add("hidden");
  if (target.matches("[data-pay-ticket]")) processTicketPayment(target.dataset.payTicket);
  if (target.matches("[data-close-payment]")) $("#paymentModal").classList.add("hidden");
  if (target.matches("[data-confirm-payment]")) confirmPayment(target.dataset.confirmPayment);
  if (target.matches("#googleLoginBtn")) demoGoogleLogin();
  if (target.matches("#printScheduleBtn")) window.print();

  if (target.matches("#logoutBtn")) {
    currentUser = null;
    localStorage.removeItem("fimax_user");
    $("#mainApp").classList.add("hidden");
    $("#landingPage").classList.remove("hidden");
  }
});

$("#authForm").addEventListener("submit", event => {
  event.preventDefault();
  const username = $("#usernameInput").value.trim();
  const email = $("#emailInput").value.trim();
  const password = $("#passwordInput").value.trim();

  if (!username || !email) {
    showToast("Email dan username wajib diisi.");
    return;
  }

  if (authMode === "signup" && password.length < 6) {
    showToast("Password minimal 6 karakter.");
    return;
  }

  currentUser = { username, email };
  localStorage.setItem("fimax_user", JSON.stringify(currentUser));
  activityStack.push(`${authMode === "signup" ? "Membuat akun" : "Login"} sebagai ${username}`);
  showMainApp();
});

$("#crudForm").addEventListener("submit", handleCrudSubmit);

$("#globalSearch").addEventListener("input", event => {
  searchGlobal(event.target.value);
});

$("#sortMovieSelect").addEventListener("change", event => {
  const value = event.target.value;
  let list = movieStore.getAll();

  if (value === "title-asc") list = bubbleSort(list, "title", "asc");
  if (value === "rating-desc") list = bubbleSort(list, "rating", "desc");
  if (value === "duration-asc") list = bubbleSort(list, "duration", "asc");

  renderMovies(list);
  activityStack.push(`Sorting film: ${value}`);
  renderAccount();
});

$("#sortFoodSelect").addEventListener("change", event => {
  const value = event.target.value;
  let list = foodStore.getAll();

  if (value === "price-asc") list = bubbleSort(list, "price", "asc");
  if (value === "price-desc") list = bubbleSort(list, "price", "desc");
  if (value === "name-asc") list = bubbleSort(list, "name", "asc");

  renderFoods(list);
  activityStack.push(`Sorting makanan: ${value}`);
  renderAccount();
});

if (currentUser) {
  showMainApp();
} else {
  renderAll();
}


window.addEventListener("load", initGoogleLogin);
