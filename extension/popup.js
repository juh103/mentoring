// 1. 현재 열려있는 탭의 content.js에게 상품명 달라고 요청
chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  chrome.tabs.sendMessage(tabs[0].id, { action: "GET_PRODUCT_NAME" }, async (response) => {
    
    if (response && response.productName) {
      console.log("감지된 상품명:", response.productName);

      // 2. 우리 백엔드 서버로 최저가 조회 API 호출
      const res = await fetch(`http://localhost:3000/api/search?keyword=${encodeURIComponent(response.productName)}`);
      const data = await res.json();

      // 3. 서버가 준 배송비 포함 최저가 데이터를 화면에 렌더링
      renderPriceList(data.items);
    } else {
      document.getElementById('result').innerText = "상품명을 찾을 수 없습니다.";
    }
  });
});

function renderPriceList(items) {
  // 가져온 items(배송비 포함 최저가 리스트)를 HTML 팝업창에 띄우는 로직
}