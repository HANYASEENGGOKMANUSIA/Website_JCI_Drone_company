
const navSlide = () => {
    const burger = document.querySelector('.burger');
    const nav = document.querySelector('.nav-links');
    if (burger) {
        burger.addEventListener('click', () => {
            nav.classList.toggle('nav-active');
            burger.classList.toggle('toggle');
        });
    }
}
navSlide();


const contactForm = document.getElementById('contactForm');
const errorDiv = document.getElementById('error-message');

if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault(); 
        
        // Ambil Nilai Input
        const name = document.getElementById('name').value;
        const phone = document.getElementById('phone').value;
        const email = document.getElementById('email').value;
        const topic = document.getElementById('category').value;
        const message = document.getElementById('message').value;
        const agreement = document.getElementById('agreement').checked;
        let errors = [];

        // Validasi Manual
        if (name.trim() === "") errors.push("Full Name required.");
        if (phone.trim() === "" || isNaN(phone) || phone.length < 10) errors.push("Invalid Phone Number.");
        if (email.indexOf('@') === -1 || email.indexOf('.') === -1) errors.push("Invalid Email.");
        if (topic === "") errors.push("Select a Topic.");
        if (message.length < 10) errors.push("Message too short.");
        if (!agreement) errors.push("Agree to Terms required.");

        if (errors.length > 0) {
            // Tampilkan Error
            errorDiv.innerHTML = errors.join("<br>");
            errorDiv.style.display = "block";
            errorDiv.style.color = "#ff4d4d";
            errorDiv.style.border = "1px solid red";
            errorDiv.style.padding = "10px";
        } else {
            // Jika Sukses -> Arahkan ke Email
            errorDiv.style.display = "none";
            
            const targetEmail = "misumimakototheoldhero@gmail.com";
            
            // Format Subjek dan Body Email agar rapi
            const subject = encodeURIComponent(`[JCI Inquiry] ${topic} - ${name}`);
            const body = encodeURIComponent(
                `Hello JCI Team,\n\n` +
                `I would like to contact you regarding ${topic}.\n\n` +
                `--- Sender Details ---\n` +
                `Name: ${name}\n` +
                `Phone: ${phone}\n` +
                `Email: ${email}\n\n` +
                `--- Message ---\n` +
                `${message}`
            );

            // Buka Aplikasi Email
            window.location.href = `mailto:${targetEmail}?subject=${subject}&body=${body}`;

            // Beri Feedback ke User
            alert("Redirecting to your email client to send the message...");
            contactForm.reset();
        }
    });
}

/* =========================================
   3. FORUM SYSTEM (FILTER + SORTING)
   ========================================= */
let currentCategory = 'All';
let currentSortOrder = 'newest'; // Default sorting
let currentOpenedPostId = null;

// A. Fungsi Mengubah Sorting (Dipanggil dari HTML onchange)
window.changeSort = function(sortValue) {
    currentSortOrder = sortValue;
    loadForumPosts(); // Reload ulang postingan dengan urutan baru
}

// B. Fungsi Filter Kategori
window.filterPosts = function(category) {
    currentCategory = category;
    const buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => {
        if (btn.innerText.includes(category) || (category === 'All' && btn.innerText === 'All')) btn.classList.add('active');
        else btn.classList.remove('active');
    });
    loadForumPosts();
}

// C. Helper: Konversi Waktu String ke Menit (Untuk Sorting Date)
// Contoh: "2h ago" -> 120, "Just now" -> 0
function parseRelativeTime(dateStr) {
    if (dateStr === "Just now") return 0;
    if (dateStr.includes("m ago")) return parseInt(dateStr) * 1; // Menit
    if (dateStr.includes("h ago")) return parseInt(dateStr) * 60; // Jam -> Menit
    if (dateStr.includes("d ago")) return parseInt(dateStr) * 1440; // Hari -> Menit
    return 999999; // Jika format tidak dikenali, anggap sangat lama
}

// D. Load & Sort & Render Postingan
function loadForumPosts() {
    const container = document.getElementById('new-posts-container');
    if (!container) return; 

    // 1. Ambil Data
    let posts = JSON.parse(localStorage.getItem('forumPosts')) || [];
    
    // 2. Filter Kategori
    let filteredPosts = posts.filter(post => currentCategory === 'All' || post.category === currentCategory);

    // 3. LOGIKA SORTING (URUTKAN DATA)
    filteredPosts.sort((a, b) => {
        // Ambil jumlah komentar (karena comments adalah array)
        const commentsA = a.comments ? a.comments.length : 0;
        const commentsB = b.comments ? b.comments.length : 0;

        // Ambil waktu (convert ke menit dulu)
        const timeA = parseRelativeTime(a.date);
        const timeB = parseRelativeTime(b.date);

        switch (currentSortOrder) {
            case 'newest': return timeA - timeB; // Waktu lebih kecil = lebih baru (0 menit yang lalu)
            case 'oldest': return timeB - timeA;
            
            case 'views-desc': return (b.views || 0) - (a.views || 0); // Banyak ke Sedikit
            case 'views-asc': return (a.views || 0) - (b.views || 0);  // Sedikit ke Banyak
            
            case 'shares-desc': return (b.shares || 0) - (a.shares || 0);
            case 'shares-asc': return (a.shares || 0) - (b.shares || 0);

            case 'comments-desc': return commentsB - commentsA;
            case 'comments-asc': return commentsA - commentsB;
            
            default: return 0;
        }
    });

    // 4. Render ke HTML
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const currentUser = localStorage.getItem('currentUser');
    const usersDB = JSON.parse(localStorage.getItem('users')) || [];
    const userObj = usersDB.find(u => u.username === currentUser);
    const isAdmin = (isLoggedIn === 'true' && userObj && userObj.role === 'admin');

    container.innerHTML = '';

    filteredPosts.forEach(post => {
        const postDiv = document.createElement('div');
        postDiv.classList.add('forum-post');
        
        let deleteBtnHTML = isAdmin ? `<button class="btn-delete" onclick="deleteForumPost(${post.id})">🗑️ Delete</button>` : '';
        let catBadge = post.category ? `<span style="background:#333; padding:2px 8px; border-radius:10px; font-size:0.7rem; color:#00eaff; margin-left:10px;">${post.category}</span>` : '';

        const likedBy = Array.isArray(post.likedBy) ? post.likedBy : [];
        const likeCount = likedBy.length;
        const isLiked = likedBy.includes(currentUser);
        const likeColorClass = isLiked ? 'liked-active' : '';
        const commentCount = post.comments ? post.comments.length : 0;

        postDiv.innerHTML = `
            <div class="card-header-flex">
                <div style="display:flex; align-items:center;">
                    <h4 style="cursor:pointer; margin-bottom:0;" onclick="openPostDetail(${post.id})" title="Click to view">${post.title}</h4>
                    ${catBadge}
                </div>
                ${deleteBtnHTML}
            </div>
            <p class="meta">By <span>${post.username}</span> • ${post.date}</p>
            <p>${post.content}</p>
            
            <div class="stats" style="margin-top:15px; border-top:1px solid #333; padding-top:10px;">
                <span>👁️ ${post.views || 0}</span> | 
                <span class="${likeColorClass}" style="cursor:pointer;" onclick="likePost(${post.id})">❤️ ${likeCount}</span> | 
                <span style="cursor:pointer;" onclick="sharePost(${post.id})">➦ ${post.shares || 0}</span> |
                <span style="cursor:pointer; color:#aaa;" onclick="openPostDetail(${post.id})">💬 ${commentCount} Comments</span>
            </div>
        `;
        container.appendChild(postDiv);
    });
}
document.addEventListener('DOMContentLoaded', loadForumPosts);

/* --- MODAL, COMMENT, LIKE, SHARE, DELETE, POST --- */

window.openPostDetail = function(id) {
    const modal = document.getElementById('post-modal');
    const posts = JSON.parse(localStorage.getItem('forumPosts')) || [];
    const post = posts.find(p => p.id === id);
    if (post) {
        currentOpenedPostId = id;
        post.views = (post.views || 0) + 1;
        localStorage.setItem('forumPosts', JSON.stringify(posts));
        loadForumPosts(); 
        const modalBody = document.getElementById('modal-post-body');
        modalBody.innerHTML = `<h2>${post.title}</h2><p class="meta">By <span>${post.username}</span> • ${post.category || 'General'} • ${post.date}</p><p style="font-size: 1.1rem; line-height: 1.8;">${post.content}</p>`;
        renderComments(post.comments || [], post.id);
        modal.style.display = "block";
    }
}

function renderComments(comments, postId) {
    const listDiv = document.getElementById('modal-comments-list');
    listDiv.innerHTML = '';
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const currentUser = localStorage.getItem('currentUser');
    const usersDB = JSON.parse(localStorage.getItem('users')) || [];
    const userObj = usersDB.find(u => u.username === currentUser);
    const isAdmin = (isLoggedIn === 'true' && userObj && userObj.role === 'admin');

    if (comments.length === 0) { listDiv.innerHTML = '<p style="color:#777;">No comments yet.</p>'; return; }

    comments.forEach((c, index) => {
        const div = document.createElement('div');
        div.classList.add('comment-item');
        let deleteCommentHTML = isAdmin ? `<span onclick="deleteComment(${postId}, ${index})" style="float:right; cursor:pointer; color:#ff4d4d; margin-left:10px; font-size:0.8rem;" title="Delete Comment">🗑️</span>` : '';
        div.innerHTML = `<div style="margin-bottom:5px;"><strong>${c.username}</strong><span class="comment-date">${c.date}</span>${deleteCommentHTML}</div><p>${c.text}</p>`;
        listDiv.appendChild(div);
    });
}

window.deleteComment = function(postId, commentIndex) {
    if(!confirm("Delete this comment?")) return;
    let posts = JSON.parse(localStorage.getItem('forumPosts')) || [];
    const postIndex = posts.findIndex(p => p.id === postId);
    if (postIndex !== -1) {
        posts[postIndex].comments.splice(commentIndex, 1);
        localStorage.setItem('forumPosts', JSON.stringify(posts));
        renderComments(posts[postIndex].comments, postId);
        loadForumPosts();
    }
}

window.submitComment = function() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const currentUser = localStorage.getItem('currentUser');
    if (isLoggedIn !== 'true') { alert("Please Login to comment!"); return; }
    const input = document.getElementById('new-comment-text');
    const text = input.value.trim();
    if (!text) return;
    let posts = JSON.parse(localStorage.getItem('forumPosts')) || [];
    const index = posts.findIndex(p => p.id === currentOpenedPostId);
    if (index !== -1) {
        if (!posts[index].comments) posts[index].comments = [];
        let displayUsername = currentUser;
        const usersDB = JSON.parse(localStorage.getItem('users')) || [];
        const userObj = usersDB.find(u => u.username === currentUser);
        if (userObj && userObj.role === 'admin') displayUsername = "@JCI_Official";
        else if(!displayUsername.startsWith('@')) displayUsername = "@" + displayUsername;
        posts[index].comments.push({ username: displayUsername, text: text, date: "Just now" });
        localStorage.setItem('forumPosts', JSON.stringify(posts));
        input.value = '';
        renderComments(posts[index].comments, currentOpenedPostId);
        loadForumPosts();
    }
}

window.closeModal = function() { document.getElementById('post-modal').style.display = "none"; currentOpenedPostId = null; }
window.onclick = function(event) { if (event.target == document.getElementById('post-modal')) closeModal(); }

window.likePost = function(id) {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const currentUser = localStorage.getItem('currentUser');
    if (isLoggedIn !== 'true') { alert("Please Login to like!"); return; }
    let posts = JSON.parse(localStorage.getItem('forumPosts')) || [];
    const index = posts.findIndex(p => p.id === id);
    if (index !== -1) {
        let post = posts[index];
        if (!Array.isArray(post.likedBy)) post.likedBy = []; 
        if (post.likedBy.includes(currentUser)) post.likedBy = post.likedBy.filter(user => user !== currentUser);
        else post.likedBy.push(currentUser);
        post.likes = post.likedBy.length; 
        localStorage.setItem('forumPosts', JSON.stringify(posts));
        loadForumPosts();
    }
}

window.sharePost = function(id) {
    if (localStorage.getItem('isLoggedIn') !== 'true') { alert("Please Login!"); return; }
    let posts = JSON.parse(localStorage.getItem('forumPosts')) || [];
    const index = posts.findIndex(p => p.id === id);
    if (index !== -1) {
        posts[index].shares = (posts[index].shares || 0) + 1;
        localStorage.setItem('forumPosts', JSON.stringify(posts));
        loadForumPosts();
        alert("Shared!");
    }
}

window.deleteForumPost = function(id) {
    if(!confirm("Delete post?")) return;
    let posts = JSON.parse(localStorage.getItem('forumPosts')) || [];
    posts = posts.filter(post => post.id != id);
    localStorage.setItem('forumPosts', JSON.stringify(posts));
    loadForumPosts();
    if (currentOpenedPostId === id) closeModal();
}

const btnPost = document.getElementById('btn-post');
if (btnPost) {
    btnPost.addEventListener('click', () => {
        const isLoggedIn = localStorage.getItem('isLoggedIn');
        const currentUser = localStorage.getItem('currentUser');
        if (isLoggedIn !== 'true') { alert("Login first!"); window.location.href = "login.html"; return; }
        const titleIn = document.getElementById('post-title').value;
        const contentIn = document.getElementById('post-content').value;
        const categoryIn = document.getElementById('post-category').value;
        if (titleIn.trim() === "" || contentIn.trim() === "") { alert("Fill all fields."); return; }
        if (categoryIn === "") { alert("Select category."); return; }
        let displayUsername = currentUser;
        const usersDB = JSON.parse(localStorage.getItem('users')) || [];
        const userObj = usersDB.find(u => u.username === currentUser);
        if (userObj && userObj.role === 'admin') displayUsername = "@JCI_Official";
        else if(!displayUsername.startsWith('@')) displayUsername = "@" + displayUsername;
        const posts = JSON.parse(localStorage.getItem('forumPosts')) || [];
        const newPost = {
            id: Date.now(),
            username: displayUsername,
            title: titleIn,
            content: contentIn,
            category: categoryIn,
            date: "Just now",
            views: 0, likes: 0, shares: 0, likedBy: [], comments: []
        };
        posts.unshift(newPost);
        localStorage.setItem('forumPosts', JSON.stringify(posts));
        // Reset Filter dan Sorting ke default saat post baru
        filterPosts('All'); 
        changeSort('newest'); // Opsional: Balik ke terbaru agar post user terlihat
        document.getElementById('post-title').value = '';
        document.getElementById('post-content').value = '';
        document.getElementById('post-category').value = '';
    });
}

// PRODUK & AUTH 
function loadProducts() {
    const container = document.getElementById('product-container');
    if (!container) return; 
    const products = JSON.parse(localStorage.getItem('products')) || [];
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const currentUser = localStorage.getItem('currentUser');
    const usersDB = JSON.parse(localStorage.getItem('users')) || [];
    const userObj = usersDB.find(u => u.username === currentUser);
    const isAdmin = (isLoggedIn === 'true' && userObj && userObj.role === 'admin');
    container.innerHTML = '';
    products.forEach(prod => {
        const card = document.createElement('div');
        card.classList.add('product-card');
        const imgPath = prod.img && prod.img.trim() !== "" ? prod.img : 'assets/images/banner.jpg';
        let deleteBtnHTML = isAdmin ? `<button class="btn-delete" style="margin-top:10px;" onclick="deleteProduct(${prod.id})">🗑️ Delete Product</button>` : '';
        card.innerHTML = `<img src="${imgPath}"><h3>${prod.name}</h3><p>${prod.desc}</p><a href="store.html"><button class="btn-buy">Buy Now</button></a><br>${deleteBtnHTML}`;
        container.appendChild(card);
    });
}
window.deleteProduct = function(id) {
    if(!confirm("Delete product?")) return;
    let products = JSON.parse(localStorage.getItem('products')) || [];
    products = products.filter(prod => prod.id != id);
    localStorage.setItem('products', JSON.stringify(products));
    loadProducts();
}
function initAdminPanel() {
    const adminPanel = document.getElementById('admin-product-panel');
    const btnAddProd = document.getElementById('btn-add-prod');
    if (!adminPanel) return;
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const currentUser = localStorage.getItem('currentUser');
    const usersDB = JSON.parse(localStorage.getItem('users')) || [];
    const userObj = usersDB.find(u => u.username === currentUser);
    if (isLoggedIn === 'true' && userObj && userObj.role === 'admin') adminPanel.style.display = 'block';
    else adminPanel.style.display = 'none';
    if (btnAddProd) {
        btnAddProd.addEventListener('click', () => {
            const nameIn = document.getElementById('prod-name').value;
            const descIn = document.getElementById('prod-desc').value;
            let imgIn = document.getElementById('prod-img').value;
            if (nameIn.trim() === "" || descIn.trim() === "") { alert("Info required."); return; }
            if (imgIn.trim() === "") imgIn = "assets/images/banner.jpg";
            const products = JSON.parse(localStorage.getItem('products')) || [];
            products.push({ id: Date.now(), name: nameIn, desc: descIn, img: imgIn });
            localStorage.setItem('products', JSON.stringify(products));
            alert("Product Added!"); loadProducts();
            document.getElementById('prod-name').value = ''; document.getElementById('prod-desc').value = ''; document.getElementById('prod-img').value = '';
        });
    }
}
document.addEventListener('DOMContentLoaded', () => { loadProducts(); initAdminPanel(); });

const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const userIn = document.getElementById('username').value;
        const passIn = document.getElementById('password').value;
        const errorMsg = document.getElementById('login-error');
        const usersDB = JSON.parse(localStorage.getItem('users')) || [];
        const foundUser = usersDB.find(u => u.username === userIn && u.password === passIn);
        if (foundUser) { localStorage.setItem('isLoggedIn', 'true'); localStorage.setItem('currentUser', foundUser.username); alert(`Welcome back, ${foundUser.username}!`); window.location.href = "index.html"; } 
        else { errorMsg.style.display = 'block'; errorMsg.innerText = "Invalid Credentials."; }
    });
}
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const userReg = document.getElementById('reg-username').value;
        const passReg = document.getElementById('reg-password').value;
        const confReg = document.getElementById('reg-confirm').value;
        const errorReg = document.getElementById('register-error');
        if(userReg === "" || passReg === "") { errorReg.style.display = 'block'; errorReg.innerText = "Fill all fields."; return; }
        if(passReg !== confReg) { errorReg.style.display = 'block'; errorReg.innerText = "Passwords mismatch."; return; }
        const usersDB = JSON.parse(localStorage.getItem('users')) || [];
        if (usersDB.find(u => u.username === userReg)) { errorReg.style.display = 'block'; errorReg.innerText = "Username taken!"; } 
        else { usersDB.push({ username: userReg, password: passReg, role: "member" }); localStorage.setItem('users', JSON.stringify(usersDB)); alert("Registered!"); window.location.href = "login.html"; }
    });
}
window.addEventListener('load', function() {
    const navLoginBtn = document.getElementById('nav-login');
    const isLogged = localStorage.getItem('isLoggedIn');
    const currentUser = localStorage.getItem('currentUser');
    if (navLoginBtn && isLogged === 'true') {
        navLoginBtn.innerText = `Logout (${currentUser})`; navLoginBtn.href = "#"; navLoginBtn.style.color = "#ff4d4d";
        navLoginBtn.addEventListener('click', function() { if (confirm("Logout now?")) { localStorage.removeItem('isLoggedIn'); localStorage.removeItem('currentUser'); window.location.href = "login.html"; } });
    }
});