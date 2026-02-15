// ==========================================
// [1] 데이터 관리 영역
// ==========================================
const MENU_DATA = [
    { id: 1, name: "아메리카노", price: 3000, icon: "☕", hasOption: true },
    { id: 2, name: "카페라떼", price: 3500, icon: "🥛", hasOption: true },
    { id: 3, name: "아몬드라떼", price: 4000, icon: "🥜", hasOption: true },
    { id: 4, name: "바닐라라떼", price: 4000, icon: "🍦", hasOption: true },
    { id: 5, name: "케모마일", price: 3500, icon: "🌼", hasOption: true },
    { id: 6, name: "블루베리밀크", price: 4500, icon: "🫐", hasOption: false, defaultOption: "ICE" },
    { id: 7, name: "두.쫀.쿠", price: 7000, icon: "🍪", hasOption: false, defaultOption: "", desc: "수제 두쫀쿠" }
];

let cart = {}; 
let selectedMenuIdForOption = null; // 옵션 선택 시 임시 저장용

// ==========================================
// [2] DOM 요소 선택
// ==========================================
const menuGrid = document.getElementById('menu-grid');
const cartItemsContainer = document.getElementById('cart-items');
const totalPriceEl = document.getElementById('total-price');

const optionModal = document.getElementById('option-modal');
const optionMenuName = document.getElementById('option-menu-name');
const btnHot = document.getElementById('btn-hot');
const btnIce = document.getElementById('btn-ice');
const closeOptionBtn = document.getElementById('close-option-btn');

const checkoutBtn = document.getElementById('checkout-btn');
const receiptModal = document.getElementById('receipt-modal');
const closeModalBtn = document.getElementById('close-modal-btn');

// ==========================================
// [3] 초기 화면 렌더링
// ==========================================
function initMenus() {
    menuGrid.innerHTML = ''; 
    MENU_DATA.forEach(menu => {
        const card = document.createElement('div');
        card.className = 'menu-card';
        // 카드를 터치(클릭)하면 handleMenuClick 함수 실행
        card.onclick = () => handleMenuClick(menu.id);
        
        const descHtml = menu.desc ? `<p class="menu-desc">${menu.desc}</p>` : '';

        card.innerHTML = `
            <div class="menu-icon">${menu.icon}</div>
            <div class="menu-info">
                <h3>${menu.name}</h3>
                ${descHtml}
                <p>${menu.price.toLocaleString()}원</p>
            </div>
        `;
        menuGrid.appendChild(card);
    });
}

// ==========================================
// [4] 핵심 로직 (장바구니 및 옵션 제어)
// ==========================================
function handleMenuClick(menuId) {
    const menu = MENU_DATA.find(m => m.id === menuId);
    
    // 옵션(HOT/ICE)이 있는 메뉴면 팝업을 띄움
    if (menu.hasOption) {
        selectedMenuIdForOption = menuId;
        optionMenuName.textContent = menu.name;
        optionModal.showModal();
    } else {
        // 옵션이 없는 메뉴(블루베리밀크, 두쫀쿠 등)는 장바구니에 바로 추가
        updateCart(menuId, menu.defaultOption, 1);
    }
}

function updateCart(menuId, option, change) {
    // 1번 메뉴 ICE -> "1_ICE" 형태로 키(Key) 생성
    const cartKey = `${menuId}_${option}`;

    if (!cart[cartKey]) {
        cart[cartKey] = 0;
    }
    
    cart[cartKey] += change;

    // 0개가 되면 장바구니에서 삭제
    if (cart[cartKey] <= 0) {
        delete cart[cartKey];
    }

    renderCart(); // 오른쪽 장바구니 화면 갱신
}

function renderCart() {
    cartItemsContainer.innerHTML = '';
    let totalPrice = 0;
    const cartKeys = Object.keys(cart);

    if (cartKeys.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-msg">메뉴를 선택해주세요.</p>';
        totalPriceEl.textContent = '0원';
        return;
    }

    cartKeys.forEach(key => {
        const qty = cart[key];
        const [menuId, option] = key.split('_'); 
        const menuInfo = MENU_DATA.find(m => m.id == menuId);
        
        const itemTotal = menuInfo.price * qty;
        totalPrice += itemTotal;

        // 화면에 보여줄 이름 조합
        const displayName = option ? `${menuInfo.name}(${option})` : menuInfo.name;

        const itemDiv = document.createElement('div');
        itemDiv.className = 'cart-item';
        itemDiv.innerHTML = `
            <div class="cart-item-name">${displayName}</div>
            <div class="cart-item-controls">
                <button onclick="updateCart(${menuId}, '${option}', -1)">-</button>
                <span>${qty}</span>
                <button onclick="updateCart(${menuId}, '${option}', 1)">+</button>
            </div>
            <div class="cart-item-price">${itemTotal.toLocaleString()}원</div>
        `;
        cartItemsContainer.appendChild(itemDiv);
    });

    totalPriceEl.textContent = `${totalPrice.toLocaleString()}원`;
}

function showReceipt() {
    const cartKeys = Object.keys(cart);
    if(cartKeys.length === 0) {
        alert("장바구니가 비어있습니다. 메뉴를 선택해 주세요!");
        return;
    }

    const receiptList = document.getElementById('receipt-list');
    receiptList.innerHTML = ''; 
    let totalPrice = 0;

    cartKeys.forEach(key => {
        const qty = cart[key];
        const [menuId, option] = key.split('_');
        const menuInfo = MENU_DATA.find(m => m.id == menuId);
        const itemTotal = menuInfo.price * qty;
        totalPrice += itemTotal;

        const displayName = option ? `${menuInfo.name}(${option})` : menuInfo.name;

        const li = document.createElement('li');
        li.innerHTML = `<span>${displayName} x ${qty}</span> <span>${itemTotal.toLocaleString()}원</span>`;
        receiptList.appendChild(li);
    });

    document.getElementById('receipt-total-price').textContent = `${totalPrice.toLocaleString()}원`;
    receiptModal.showModal();
}

// ==========================================
// [5] 이벤트 리스너 연결
// ==========================================
btnHot.addEventListener('click', () => {
    updateCart(selectedMenuIdForOption, 'HOT', 1);
    optionModal.close();
});

btnIce.addEventListener('click', () => {
    updateCart(selectedMenuIdForOption, 'ICE', 1);
    optionModal.close();
});

closeOptionBtn.addEventListener('click', () => {
    optionModal.close();
});

checkoutBtn.addEventListener('click', showReceipt);
closeModalBtn.addEventListener('click', () => {
    receiptModal.close();
    // 장바구니 초기화
    // cart = {};
    // renderCart();
});

initMenus();