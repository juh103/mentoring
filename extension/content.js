// 쇼핑몰별 상품명이 들어있는 HTML 태그 클래스/ID 정의
function getProductName() {
  const host = window.location.hostname;
  let title = "";

  if (host.includes("11st.co.kr")) {
    // 11번가 상품 제목 태그
    title = document.querySelector('.title_text')?.innerText;
  } else if (host.includes("coupang.com")) {
    // 쿠팡 상품 제목 태그
    title = document.querySelector('.prod-buy-header__title')?.innerText;
  } else if (host.includes("gmarket.co.kr")) {
    // G마켓 상품 제목 태그
    title = document.querySelector('.itemtit')?.innerText;
  }

  // 양옆 공백 및 특수문자 정제
  return title ? title.trim() : null;
}

// 추출된 상품명을 익스텐션 팝업(popup.js)으로 전달
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "GET_PRODUCT_NAME") {
    const productName = getProductName();
    sendResponse({ productName: productName });
  }
});