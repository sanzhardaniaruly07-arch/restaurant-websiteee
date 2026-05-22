// ========== СЕБЕТ ЖҮЙЕСІ ==========
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Себетті сақтау
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    updateCartSidebar();
}

// Себеттегі заттар санын жаңарту
function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartCountElements = document.querySelectorAll('#cartCount');
    cartCountElements.forEach(el => {
        if (el) el.textContent = count;
    });
}

// Бүйірлік себетті жаңарту
function updateCartSidebar() {
    const sidebar = document.getElementById('cartSidebar');
    if (!sidebar) return;
    
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliveryFee = subtotal > 3000 ? 0 : 500;
    const total = subtotal + deliveryFee;
    
    const sidebarContent = document.getElementById('sidebarCartItems');
    const sidebarSubtotal = document.getElementById('sidebarSubtotal');
    const sidebarTotal = document.getElementById('sidebarTotal');
    
    if (cart.length === 0) {
        if (sidebarContent) {
            sidebarContent.innerHTML = '<p style="text-align:center; color:#999;">Себет бос</p>';
        }
        if (sidebarSubtotal) sidebarSubtotal.textContent = '0 ₸';
        if (sidebarTotal) sidebarTotal.textContent = '0 ₸';
        return;
    }
    
    if (sidebarContent) {
        sidebarContent.innerHTML = '';
        cart.forEach(item => {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'sidebar-cart-item';
            itemDiv.innerHTML = `
                <div class="sidebar-item-info">
                    <span class="sidebar-item-name">${item.name}</span>
                    <span class="sidebar-item-price">${item.price.toLocaleString()} ₸</span>
                </div>
                <div class="sidebar-item-qty">
                    <button onclick="updateQuantity('${item.name}', -1)">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="updateQuantity('${item.name}', 1)">+</button>
                </div>
            `;
            sidebarContent.appendChild(itemDiv);
        });
    }
    
    if (sidebarSubtotal) sidebarSubtotal.textContent = subtotal.toLocaleString() + ' ₸';
    if (sidebarTotal) sidebarTotal.textContent = total.toLocaleString() + ' ₸';
}

// Себетке қосу
function addToCart(name, price, quantity = 1) {
    const existing = cart.find(item => item.name === name);
    if (existing) {
        existing.quantity += quantity;
    } else {
        cart.push({ name, price, quantity });
    }
    saveCart();
    showNotification(`${name} себетке қосылды!`, 'success');
    openCartSidebar();
}

// Себеттен алу
function removeFromCart(name) {
    cart = cart.filter(item => item.name !== name);
    saveCart();
    if (window.location.pathname.includes('order.html')) {
        displayCart();
    }
    showNotification(`${name} себеттен алынды`, 'info');
}

// Санын өзгерту
function updateQuantity(name, delta) {
    const item = cart.find(i => i.name === name);
    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) {
            removeFromCart(name);
        } else {
            saveCart();
        }
    }
    if (window.location.pathname.includes('order.html')) {
        displayCart();
    }
}

// Хабарландыру
function showNotification(message, type = 'success') {
    const colors = {
        success: '#4CAF50',
        error: '#f44336',
        info: '#2196F3',
        warning: '#ff9800'
    };
    
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i> 
        ${message}
    `;
    notification.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: ${colors[type]};
        color: white;
        padding: 12px 24px;
        border-radius: 40px;
        z-index: 2000;
        animation: slideIn 0.3s ease;
        font-family: monospace;
        font-size: 14px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
    `;
    document.body.appendChild(notification);
    setTimeout(() => {
        if (notification && notification.remove) notification.remove();
    }, 3000);
}

// Себет бүйірлік панельін ашу
function openCartSidebar() {
    const sidebar = document.getElementById('cartSidebar');
    if (sidebar) {
        sidebar.classList.add('open');
    }
}

function closeCartSidebar() {
    const sidebar = document.getElementById('cartSidebar');
    if (sidebar) {
        sidebar.classList.remove('open');
    }
}

// ========== БАСТЫ БЕТТЕГІ АНИМАЦИЯ ==========
function animateStats() {
    const stats = document.querySelectorAll('.stat-number');
    stats.forEach(stat => {
        const target = parseInt(stat.dataset.count);
        if (!target) return;
        
        let current = 0;
        const increment = target / 50;
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                stat.textContent = target.toLocaleString();
                clearInterval(timer);
            } else {
                stat.textContent = Math.floor(current).toLocaleString();
            }
        }, 30);
    });
}

// ========== СЕБЕТТІ КӨРСЕТУ (order.html) ==========
function displayCart() {
    const cartContainer = document.getElementById('cartItems');
    const subtotalSpan = document.getElementById('subtotal');
    const deliverySpan = document.getElementById('deliveryFee');
    const totalSpan = document.getElementById('totalAmount');
    
    if (!cartContainer) return;
    
    if (cart.length === 0) {
        cartContainer.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-basket"></i>
                <p>Себет бос</p>
                <a href="menu.html" class="btn btn-primary">Мәзірге өту</a>
            </div>
        `;
        if (subtotalSpan) subtotalSpan.textContent = '0 ₸';
        if (totalSpan) totalSpan.textContent = '0 ₸';
        return;
    }
    
    let subtotal = 0;
    cartContainer.innerHTML = '';
    
    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">${item.price.toLocaleString()} ₸</div>
            </div>
            <div class="cart-item-actions">
                <div class="cart-item-qty">
                    <button onclick="updateQuantity('${item.name.replace(/'/g, "\\'")}', -1)">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="updateQuantity('${item.name.replace(/'/g, "\\'")}', 1)">+</button>
                </div>
                <div class="cart-item-total">${itemTotal.toLocaleString()} ₸</div>
                <div class="cart-item-remove" onclick="removeFromCart('${item.name.replace(/'/g, "\\'")}')">
                    <i class="fas fa-trash"></i>
                </div>
            </div>
        `;
        cartContainer.appendChild(cartItem);
    });
    
    const deliveryFee = subtotal > 3000 ? 0 : 500;
    const total = subtotal + deliveryFee;
    
    if (subtotalSpan) subtotalSpan.textContent = subtotal.toLocaleString() + ' ₸';
    if (deliverySpan) deliverySpan.textContent = deliveryFee + ' ₸';
    if (totalSpan) totalSpan.textContent = total.toLocaleString() + ' ₸';
}

// ========== ТӨЛЕМ МОДАЛЫ ==========
function showPaymentModal(orderData, totalAmount) {
    const modal = document.getElementById('paymentModal');
    const modalBody = document.getElementById('modalBody');
    
    if (!modal || !modalBody) return;
    
    let paymentContent = '';
    if (orderData.payment === 'card') {
        paymentContent = `
            <h3 style="color:#b45f2b;">💳 Банк картасымен төлеу</h3>
            <p>Төлем сомасы: <strong>${totalAmount.toLocaleString()} ₸</strong></p>
            <div class="payment-qr">
                <img src="https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg" alt="QR">
                <p>QR кодты сканерлеңіз</p>
            </div>
            <div style="background:#f5f5f5; padding:15px; border-radius:10px;">
                <p><strong>Карта нөмірі:</strong> 4405 4321 1234 5678</p>
                <p><strong>Алушы:</strong> "Асхана & Дәм" ЖШС</p>
                <p><strong>БИН:</strong> 150640012345</p>
            </div>
            <button onclick="completeOrder()" class="btn" style="width:100%; margin-top:20px; background:#b45f2b;">Төлемді растау</button>
        `;
    } else if (orderData.payment === 'kaspi') {
        paymentContent = `
            <h3 style="color:#b45f2b;">🏦 Kaspi.kz арқылы төлеу</h3>
            <p>Төлем сомасы: <strong>${totalAmount.toLocaleString()} ₸</strong></p>
            <div class="payment-qr">
                <img src="https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg" alt="Kaspi QR">
                <p>Kaspi.kz қосымшасын ашып, QR кодты сканерлеңіз</p>
            </div>
            <div style="background:#f5f5f5; padding:15px; border-radius:10px;">
                <p><strong>Kaspi Gold:</strong> +7 777 123 4567</p>
                <p><strong>Алушы:</strong> Асанов Асан</p>
                <p><strong>Магнит нөмірі:</strong> 1234 5678 9012 3456</p>
            </div>
            <button onclick="completeOrder()" class="btn" style="width:100%; margin-top:20px; background:#b45f2b;">Төлемді растау</button>
        `;
    } else {
        paymentContent = `
            <h3 style="color:#b45f2b;">💰 Қолма-қол төлем</h3>
            <p>Тапсырыс сомасы: <strong>${totalAmount.toLocaleString()} ₸</strong></p>
            <p style="margin:20px 0;">Сіз тапсырысты алған кезде қолма-қол төлейсіз</p>
            <button onclick="completeOrder()" class="btn" style="width:100%; margin-top:20px; background:#b45f2b;">Тапсырысты растау</button>
        `;
    }
    
    modalBody.innerHTML = paymentContent;
    modal.style.display = 'block';
}

function completeOrder() {
    const modal = document.getElementById('paymentModal');
    if (modal) modal.style.display = 'none';
    
    // Тапсырыс деректерін консольға шығару
    const order = {
        orderNumber: 'ORD-' + Date.now(),
        date: new Date().toLocaleString(),
        items: cart,
        customer: {
            name: document.getElementById('fullName')?.value,
            phone: document.getElementById('phone')?.value,
            address: document.getElementById('address')?.value
        }
    };
    
    console.log('Жаңа тапсырыс:', order);
    
    alert(`✅ Тапсырыс қабылданды!\n\nНөмірі: ${order.orderNumber}\nСомасы: ${document.getElementById('totalAmount')?.textContent}\n\nҚызметкер жақын арада сізбен байланысады.\nТелефон: ${order.customer.phone}`);
    
    // Себетті тазалау
    cart = [];
    saveCart();
    
    // Форманы тазалау
    const form = document.getElementById('orderForm');
    if (form) form.reset();
    
    // Себетті жаңарту
    if (window.location.pathname.includes('order.html')) {
        displayCart();
    }
}

// ========== ТАПСЫРЫС ФОРМАСЫ ==========
function initOrderForm() {
    const form = document.getElementById('orderForm');
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        if (cart.length === 0) {
            showNotification('Себет бос! Алдымен тағам таңдаңыз.', 'warning');
            return;
        }
        
        const fullName = document.getElementById('fullName')?.value;
        const phone = document.getElementById('phone')?.value;
        const address = document.getElementById('address')?.value;
        const payment = document.querySelector('input[name="payment"]:checked')?.value;
        
        if (!fullName || !phone || !address || !payment) {
            showNotification('Барлық міндетті өрістерді толтырыңыз!', 'error');
            return;
        }
        
        const subtotal = cart.reduce((sum, i) => sum + (i.price * i.quantity), 0);
        const deliveryFee = subtotal > 3000 ? 0 : 500;
        const total = subtotal + deliveryFee;
        
        const orderData = { fullName, phone, address, payment, cart, subtotal, deliveryFee, total };
        
        showPaymentModal(orderData, total);
    });
}

// ========== ПРОМО-КОД ==========
function initPromoCode() {
    const promoBtn = document.getElementById('applyPromoBtn');
    if (!promoBtn) return;
    
    const promoInput = document.getElementById('promoCode');
    const promoMessage = document.getElementById('promoMessage');
    
    promoBtn.addEventListener('click', () => {
        const code = promoInput.value.trim().toUpperCase();
        
        if (code === 'BAUYRSAG20') {
            const subtotal = cart.reduce((sum, i) => sum + (i.price * i.quantity), 0);
            const discount = subtotal * 0.2;
            const newSubtotal = subtotal - discount;
            const deliveryFee = newSubtotal > 3000 ? 0 : 500;
            const total = newSubtotal + deliveryFee;
            
            if (promoMessage) {
                promoMessage.innerHTML = '<span style="color:#4CAF50;">✅ Промо-код қолданылды! 20% жеңілдік</span>';
                promoMessage.style.color = '#4CAF50';
            }
            
            // Жеңілдікті көрсету
            const discountSpan = document.getElementById('discountAmount');
            if (discountSpan) discountSpan.textContent = discount.toLocaleString() + ' ₸';
            
            const subtotalSpan = document.getElementById('subtotal');
            if (subtotalSpan) subtotalSpan.textContent = newSubtotal.toLocaleString() + ' ₸';
            
            const totalSpan = document.getElementById('totalAmount');
            if (totalSpan) totalSpan.textContent = total.toLocaleString() + ' ₸';
            
            showNotification('20% жеңілдік қосылды!', 'success');
        } else if (code === 'FREE1000') {
            const subtotal = cart.reduce((sum, i) => sum + (i.price * i.quantity), 0);
            const discount = 1000;
            const newSubtotal = Math.max(0, subtotal - discount);
            const deliveryFee = newSubtotal > 3000 ? 0 : 500;
            const total = newSubtotal + deliveryFee;
            
            if (promoMessage) {
                promoMessage.innerHTML = '<span style="color:#4CAF50;">✅ Промо-код қолданылды! 1000₸ жеңілдік</span>';
            }
            
            const discountSpan = document.getElementById('discountAmount');
            if (discountSpan) discountSpan.textContent = discount.toLocaleString() + ' ₸';
            
            const subtotalSpan = document.getElementById('subtotal');
            if (subtotalSpan) subtotalSpan.textContent = newSubtotal.toLocaleString() + ' ₸';
            
            const totalSpan = document.getElementById('totalAmount');
            if (totalSpan) totalSpan.textContent = total.toLocaleString() + ' ₸';
            
            showNotification('1000₸ жеңілдік қосылды!', 'success');
        } else if (code !== '') {
            if (promoMessage) {
                promoMessage.innerHTML = '<span style="color:#f44336;">❌ Промо-код жарамсыз</span>';
            }
            showNotification('Промо-код жарамсыз', 'error');
        }
    });
}

// ========== МӘЗІР СҮЗГІСІ ==========
function initMenuFilter() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const menuItems = document.querySelectorAll('.menu-card');
    
    if (!filterButtons.length) return;
    
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Белсенді батырманы өзгерту
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const category = btn.dataset.category;
            
            menuItems.forEach(item => {
                if (category === 'all' || item.dataset.category === category) {
                    item.style.display = 'block';
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'scale(1)';
                    }, 10);
                } else {
                    item.style.opacity = '0';
                    item.style.transform = 'scale(0.8)';
                    setTimeout(() => {
                        item.style.display = 'none';
                    }, 300);
                }
            });
        });
    });
}

// ========== ІЗДЕУ ЖҮЙЕСІ ==========
function initSearch() {
    const searchInput = document.getElementById('searchInput');
    if (!searchInput) return;
    
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase().trim();
        const menuItems = document.querySelectorAll('.menu-card');
        
        menuItems.forEach(item => {
            const name = item.querySelector('h3')?.textContent.toLowerCase() || '';
            const desc = item.querySelector('p')?.textContent.toLowerCase() || '';
            
            if (name.includes(searchTerm) || desc.includes(searchTerm) || searchTerm === '') {
                item.style.display = 'block';
                item.style.opacity = '1';
                setTimeout(() => {
                    item.style.transform = 'scale(1)';
                }, 10);
            } else {
                item.style.opacity = '0';
                item.style.transform = 'scale(0.8)';
                setTimeout(() => {
                    item.style.display = 'none';
                }, 300);
            }
        });
    });
}

// ========== МӘЗІРДІ ЖҮКТЕУ ==========
function loadMenu() {
    const menuGrid = document.getElementById('menuGrid');
    if (!menuGrid) return;
    
    const menuData = [
        // Ет тағамдары
        { name: 'Бесбармақ', price: 2500, category: 'meat', description: 'Қой еті, жұқа жайма, сорпа', icon: '🍖' },
        { name: 'Қуырдақ', price: 2200, category: 'meat', description: 'Бауыр, өкпе, жүрек, картоп', icon: '🍲' },
        { name: 'Қазы-қарта', price: 3500, category: 'meat', description: 'Қазы және қарта еті', icon: '🥓' },
        { name: 'Сүр ет', price: 2800, category: 'meat', description: 'Тұздалған жылқы еті', icon: '🥩' },
        { name: 'Кәуап', price: 1500, category: 'meat', description: 'Шұжық тәрізді ет', icon: '🍢' },
        { name: 'Тас кәуап', price: 2000, category: 'meat', description: 'Тасқа пісірілген ет', icon: '🔥' },
        
        // Тоқаштар
        { name: 'Бауырсақ', price: 800, category: 'pastries', description: '10 дана қуырылған қамыр', icon: '🥨' },
        { name: 'Мәнті', price: 1800, category: 'pastries', description: '5 дана буға пісірілген', icon: '🥟' },
        { name: 'Самса', price: 500, category: 'pastries', description: '1 дана етті самса', icon: '🥮' },
        { name: 'Шелпек', price: 400, category: 'pastries', description: 'Жұқа қуырылған тоқаш', icon: '🥞' },
        { name: 'Пәрменше', price: 600, category: 'pastries', description: 'Ет қосылған тоқаш', icon: '🥐' },
        
        // Сорпалар
        { name: 'Сорпа', price: 1200, category: 'soups', description: 'Қой еті қосылған сорпа', icon: '🥣' },
        { name: 'Кеспе көже', price: 1000, category: 'soups', description: 'Қол кеспе қосылған сорпа', icon: '🍜' },
        { name: 'Қосық көже', price: 1300, category: 'soups', description: 'Қой және жылқы еті қосылған', icon: '🍲' },
        
        // Сусындар
        { name: 'Қымыз', price: 400, category: 'drinks', description: 'Биеден жасалған сусын', icon: '🥛' },
        { name: 'Шұбат', price: 350, category: 'drinks', description: 'Түйеден жасалған сусын', icon: '🧴' },
        { name: 'Шай', price: 200, category: 'drinks', description: 'Шәйнек шай', icon: '🍵' },
        { name: 'Компот', price: 300, category: 'drinks', description: 'Үй компоты', icon: '🥤' },
        
        // Салаттар
        { name: 'Қазақ салаты', price: 1200, category: 'salads', description: 'Көкөніс, шұжық, майонез', icon: '🥗' },
        { name: 'Корей салаты', price: 800, category: 'salads', description: 'Сәбіз корейше', icon: '🥕' },
        
        // Демалыс жиынтықтары
        { name: 'Мерекелік жиынтық', price: 8900, category: 'sets', description: 'Бесбармақ, қуырдақ, бауырсақ, салат, шай. 4 адамға', icon: '🎊' },
        { name: 'Отбасылық жиынтық', price: 15000, category: 'sets', description: '6 түрлі тағам, сорпа, салқын сусындар. 6 адамға', icon: '👨‍👩‍👧‍👦' },
        { name: 'Дәмді жиынтық', price: 5000, category: 'sets', description: 'Мәнті + бауырсақ + салат + шай. 2 адамға', icon: '🍽️' }
    ];
    
    menuGrid.innerHTML = '';
    
    menuData.forEach(item => {
        const menuCard = document.createElement('div');
        menuCard.className = 'menu-card';
        menuCard.dataset.category = item.category;
        menuCard.innerHTML = `
            <div class="menu-card-icon">${item.icon}</div>
            <h3>${item.name}</h3>
            <p>${item.description}</p>
            <div class="menu-card-price">${item.price.toLocaleString()} ₸</div>
            <button class="add-to-cart" onclick="addToCart('${item.name.replace(/'/g, "\\'")}', ${item.price})">
                <i class="fas fa-cart-plus"></i> Себетке
            </button>
        `;
        menuGrid.appendChild(menuCard);
    });
}

// ========== РЕЙТИНГ ЖҮЙЕСІ ==========
function initRating() {
    const stars = document.querySelectorAll('.star-rating i');
    const ratingInput = document.getElementById('ratingValue');
    
    if (!stars.length) return;
    
    stars.forEach((star, index) => {
        star.addEventListener('click', () => {
            const rating = index + 1;
            if (ratingInput) ratingInput.value = rating;
            
            stars.forEach((s, i) => {
                if (i < rating) {
                    s.classList.remove('far');
                    s.classList.add('fas');
                    s.style.color = '#ffc107';
                } else {
                    s.classList.remove('fas');
                    s.classList.add('far');
                    s.style.color = '#ddd';
                }
            });
        });
        
        star.addEventListener('mouseenter', () => {
            stars.forEach((s, i) => {
                if (i <= index) {
                    s.style.color = '#ffc107';
                } else {
                    s.style.color = '#ddd';
                }
            });
        });
        
        star.addEventListener('mouseleave', () => {
            const currentRating = parseInt(ratingInput?.value) || 0;
            stars.forEach((s, i) => {
                if (i < currentRating) {
                    s.style.color = '#ffc107';
                } else {
                    s.style.color = '#ddd';
                }
            });
        });
    });
}

// ========== ПІКІР ЖҮКТЕУ ==========
function loadReviews() {
    const reviewsContainer = document.getElementById('reviewsContainer');
    if (!reviewsContainer) return;
    
    const reviews = JSON.parse(localStorage.getItem('reviews')) || [
        { name: 'Айжан Омарова', rating: 5, text: 'Өте дәмді тағамдар! Бауырсақтары ерекше.', date: '2025-03-15' },
        { name: 'Ербол Қасымов', rating: 4, text: 'Бесбармақ тамаша. Жеткізу тез.', date: '2025-03-14' },
        { name: 'Гүлмира Асанова', rating: 5, text: 'Мерекелік жиынтыққа тапсырыс бердік. Бәрі өте қанағаттандық.', date: '2025-03-12' }
    ];
    
    reviewsContainer.innerHTML = '';
    
    reviews.forEach(review => {
        const reviewDiv = document.createElement('div');
        reviewDiv.className = 'review-card';
        
        let stars = '';
        for (let i = 0; i < 5; i++) {
            stars += i < review.rating ? '★' : '☆';
        }
        
        reviewDiv.innerHTML = `
            <div class="review-header">
                <strong>${review.name}</strong>
                <div class="review-stars">${stars}</div>
            </div>
            <p>${review.text}</p>
            <small>${review.date}</small>
        `;
        reviewsContainer.appendChild(reviewDiv);
    });
}

function submitReview() {
    const name = document.getElementById('reviewName')?.value;
    const rating = document.getElementById('ratingValue')?.value;
    const text = document.getElementById('reviewText')?.value;
    
    if (!name || !rating || !text) {
        showNotification('Барлық өрістерді толтырыңыз!', 'error');
        return;
    }
    
    const reviews = JSON.parse(localStorage.getItem('reviews')) || [];
    reviews.unshift({
        name,
        rating: parseInt(rating),
        text,
        date: new Date().toISOString().split('T')[0]
    });
    
    localStorage.setItem('reviews', JSON.stringify(reviews));
    loadReviews();
    
    document.getElementById('reviewName').value = '';
    document.getElementById('ratingValue').value = '';
    document.getElementById('reviewText').value = '';
    
    // Жұлдыздарды тазалау
    const stars = document.querySelectorAll('.star-rating i');
    stars.forEach(star => {
        star.classList.remove('fas');
        star.classList.add('far');
        star.style.color = '#ddd';
    });
    
    showNotification('Пікіріңіз үшін рахмет!', 'success');
}

// ========== КАРУСЕЛЬ ==========
function initCarousel() {
    const carousel = document.querySelector('.carousel-track');
    const slides = document.querySelectorAll('.carousel-slide');
    const prevBtn = document.getElementById('carouselPrev');
    const nextBtn = document.getElementById('carouselNext');
    
    if (!carousel || !slides.length) return;
    
    let currentIndex = 0;
    const slideWidth = slides[0].offsetWidth;
    const totalSlides = slides.length;
    
    function updateCarousel() {
        carousel.style.transform = `translateX(-${currentIndex * slideWidth}px)`;
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            currentIndex = (currentIndex + 1) % totalSlides;
            updateCarousel();
        });
    }
    
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            currentIndex = (currentIndex - 1 + totalSlides) % totalSlides;
            updateCarousel();
        });
    }
    
    // Авто слайд
    setInterval(() => {
        currentIndex = (currentIndex + 1) % totalSlides;
        updateCarousel();
    }, 5000);
}

// ========== АДАПТИВТІ МЕНЮ ==========
function initMobileMenu() {
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            menuToggle.classList.toggle('active');
        });
    }
}

// ========== БАРЛЫҒЫН БАСТАУ ==========
document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    updateCartSidebar();
    animateStats();
    loadMenu();
    initOrderForm();
    initPromoCode();
    initMenuFilter();
    initSearch();
    initRating();
    loadReviews();
    initCarousel();
    initMobileMenu();
});

// ========== СЕБЕТ БҮЙІРЛІК ПАНЕЛЬ ==========
// Бүйірлік себеттің CSS-ін қосу
const sidebarStyle = document.createElement('style');
sidebarStyle.textContent = `
    .cart-sidebar {
        position: fixed;
        right: -400px;
        top: 0;
        width: 400px;
        height: 100vh;
        background: white;
        box-shadow: -2px 0 10px rgba(0,0,0,0.1);
        z-index: 1500;
        transition: right 0.3s ease;
        display: flex;
        flex-direction: column;
    }
    
    .cart-sidebar.open {
        right: 0;
    }
    
    .cart-sidebar-header {
        background: #b45f2b;
        color: white;
        padding: 20px;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }
    
    .cart-sidebar-header h3 {
        margin: 0;
    }
    
    .cart-sidebar-header .close-cart {
        cursor: pointer;
        font-size: 24px;
    }
    
    .cart-sidebar-items {
        flex: 1;
        overflow-y: auto;
        padding: 20px;
    }
    
    .cart-sidebar-footer {
        border-top: 1px solid #eee;
        padding: 20px;
    }
    
    .cart-sidebar-footer .total-row {
        display: flex;
        justify-content: space-between;
        margin-bottom: 10px;
    }
    
    .cart-sidebar-footer .grand-total {
        font-size: 18px;
        font-weight: bold;
        color: #b45f2b;
        border-top: 1px solid #eee;
        padding-top: 10px;
        margin-top: 10px;
    }
    
    .cart-sidebar-footer .btn {
        width: 100%;
        margin-top: 15px;
        text-align: center;
    }
    
    .sidebar-cart-item {
        margin-bottom: 15px;
        padding-bottom: 10px;
        border-bottom: 1px solid #eee;
    }
    
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @media (max-width: 480px) {
        .cart-sidebar {
            width: 100%;
            right: -100%;
        }
    }
`;

document.head.appendChild(sidebarStyle);

// Себет бүйірлік панелін HTML-ге қосу
const cartSidebarHTML = `
    <div id="cartSidebar" class="cart-sidebar">
        <div class="cart-sidebar-header">
            <h3><i class="fas fa-shopping-cart"></i> Менің себетім</h3>
            <span class="close-cart" onclick="closeCartSidebar()">&times;</span>
        </div>
        <div class="cart-sidebar-items" id="sidebarCartItems">
            <p style="text-align:center; color:#999;">Себет бос</p>
        </div>
        <div class="cart-sidebar-footer">
            <div class="total-row">
                <span>Қосымша сома:</span>
                <span id="sidebarSubtotal">0 ₸</span>
            </div>
            <div class="total-row grand-total">
                <span>Барлығы:</span>
                <span id="sidebarTotal">0 ₸</span>
            </div>
            <a href="order.html" class="btn" style="background:#b45f2b;">Тапсырыс беру</a>
        </div>
    </div>
`;

document.body.insertAdjacentHTML('beforeend', cartSidebarHTML);