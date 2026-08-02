const express = require('express');
const axios = require('axios');
const cors = require('cors');
const db = require('./DB');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/api/search', async (req, res) => {
  const { keyword } = req.query;
  if (!keyword) return res.status(400).json({ error: '검색어가 필요합니다.' });

  try {
    // 1. 기존 네이버 API 호출 및 가격 계산
    const response = await axios.get('https://openapi.naver.com/v1/search/shop.json', {
      params: { query: keyword, display: 10 },
      headers: {
        'X-Naver-Client-Id': process.env.NAVER_CLIENT_ID,
        'X-Naver-Client-Secret': process.env.NAVER_CLIENT_SECRET,
      }
    });

    const items = response.data.items.map(item => {
      const price = parseInt(item.lprice, 10) || 0;
      const deliveryFee = parseInt(item.deliveryFee, 10) || 0;
      return {
        productId: item.productId, // 네이버 고유 상품 ID
        title: item.title.replace(/<b>/g, '').replace(/<\/b>/g, ''),
        mallName: item.mallName,
        price,
        deliveryFee,
        totalPrice: price + deliveryFee,
        productUrl: item.link
      };
    });

    // 2. DB에 가격 히스토리 저장
    savePriceHistories(items);

    // 3. 응답 반환
    items.sort((a, b) => a.totalPrice - b.totalPrice);
    res.json({ keyword, items });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: '서버 에러' });
  }
});

// DB 히스토리 저장 함수 예시
async function savePriceHistories(items) {
  for (const item of items) {
    try {
      const productId = parseInt(item.productId, 10);
      if (isNaN(productId)) continue; // 유효하지 않은 ID 무시

      // 1) products 테이블에 상품 정보 저장 (이미 존재하면 무시)
      await db.query(
        `INSERT IGNORE INTO products (product_id, name, category, image_url) 
         VALUES (?, ?, ?, ?)`,
        [productId, item.title, item.category, item.imageUrl]
      );

      // 2) malls 테이블에서 쇼핑몰 ID 조회 및 생성
      let [malls] = await db.query(`SELECT mall_id FROM malls WHERE name = ?`, [item.mallName]);
      let mallId;

      if (malls.length === 0) {
        // 임의의 유일한 mall_id 생성 (현재 시각 기반 수치)
        mallId = Date.now() + Math.floor(Math.random() * 1000);
        await db.query(
          `INSERT INTO malls (mall_id, name, api_type) VALUES (?, ?, 'NAVER_API')`,
          [mallId, item.mallName]
        );
      } else {
        mallId = malls[0].mall_id;
      }

      // 3) listings 테이블에 등록 정보 추가/업데이트
      // Note: listings의 seller_id는 비회원 수집용 System ID('SYSTEM_BOT') 사용
      const systemSellerId = '00000000-0000-0000-0000-000000000000';
      
      // 먼저 시스템 더미 셀러 계정이 users 테이블에 없으면 임시 추가 (외래키 제약조건 충족용)
      await db.query(
        `INSERT IGNORE INTO users (user_id, email, oauth_provider, oauth_id, role) 
         VALUES (?, 'system@bot.com', 'system', 'system', 'admin')`,
        [systemSellerId]
      );

      const [listingResult] = await db.query(
        `SELECT listing_id FROM listings WHERE product_id = ? AND mall_id = ?`,
        [productId, mallId]
      );

      let listingId;

      if (listingResult.length > 0) {
        listingId = listingResult[0].listing_id;
        // 기존 listings 가격 및 업데이트 시간 갱신
        await db.query(
          `UPDATE listings 
           SET price = ?, shipping_fee = ?, total_price = ?, updated_at = NOW() 
           WHERE listing_id = ?`,
          [item.price, item.deliveryFee, item.totalPrice, listingId]
        );
      } else {
        listingId = Date.now() + Math.floor(Math.random() * 1000);
        await db.query(
          `INSERT INTO listings 
           (listing_id, product_id, mall_id, seller_id, price, shipping_fee, total_price, product_url) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [listingId, productId, mallId, systemSellerId, item.price, item.deliveryFee, item.totalPrice, item.productUrl]
        );
      }

      // 4) price_histories 테이블에 변동 이력 기록
      const historyId = Date.now() + Math.floor(Math.random() * 1000);
      await db.query(
        `INSERT INTO price_histories (history_id, listing_id, price, recorded_at) 
         VALUES (?, ?, ?, NOW())`,
        [historyId, listingId, item.totalPrice]
      );

    } catch (err) {
      console.error(`[DB 저장 실패] 상품 ID (${item.productId}):`, err.message);
    }
  }
}

app.listen(PORT, () => {
  console.log(`가격 비교 서버가 http://localhost:${PORT} 에서 정상 실행 중입니다!`);
});