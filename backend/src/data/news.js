/**
 * News feed served by GET /api/news and GET /api/bootstrap.
 * The first entry is rendered as the featured story, the rest as side cards.
 */
export const news = [
  {
    key: 'anniversary',
    tag: 'Sự kiện',
    date: '15.11.2025',
    read: '4 phút đọc',
    img: '/assets/images/news-anniversary.webp',
    imgAlt: 'Đại diện lãnh đạo và nhân viên Ojitex tại lễ kỷ niệm 25 năm hoạt động',
    imgWidth: 1600,
    imgHeight: 1067,
    mediaAriaLabel: 'Đọc bài: Lễ kỷ niệm 25 năm Ojitex',
    cardTitle: 'Lễ kỷ niệm 25 năm Ojitex: Hành trình 1 phần 4 thế kỷ kiến tạo giá trị',
    modalTitle: 'Lễ kỷ niệm 25 năm hoạt động – Hành trình 1 phần 4 thế kỷ kiến tạo giá trị',
    excerpt: 'Với chủ đề “Green Legacy – Bright Future”, Ojitex nhìn lại hành trình 25 năm và tôn vinh những con người đã viết nên cột mốc đáng tự hào.',
    lead: 'Công ty TNHH Ojitex (Việt Nam) long trọng tổ chức Lễ kỷ niệm 25 năm hoạt động với chủ đề “Green Legacy – Bright Future” (Di sản xanh – Tương lai sáng), đánh dấu cột mốc quan trọng trong hành trình xây dựng và phát triển.',
    body: [
      '<p>Ngày 15/11/2025, trong không khí trang trọng và đầy tự hào, Ojitex chào đón các vị khách quý, đại diện Tập đoàn Oji Holdings cùng các thế hệ cán bộ, nhân viên đã đồng hành cùng công ty trong suốt 25 năm qua. Đây là dịp để tri ân những nỗ lực bền bỉ, tinh thần đoàn kết và sự cống hiến không ngừng của toàn thể đội ngũ.</p>',
      '<p>Trong một phần tư thế kỷ, Ojitex đã từng bước khẳng định dấu ấn của mình thông qua việc mở rộng quy mô nhà máy, đầu tư công nghệ hiện đại, cải tiến sản phẩm và xây dựng hệ thống quản lý chất lượng tiên tiến. Bên cạnh đó, công ty luôn kiên định với mục tiêu phát triển bền vững, nâng cao giá trị cho khách hàng và đóng góp tích cực cho cộng đồng.</p>',
      '<blockquote>“Không chỉ sản xuất thùng carton – chúng tôi tạo ra giải pháp bao bì tối ưu cho doanh nghiệp của bạn.”</blockquote>',
      '<p>Buổi lễ cũng là lời hứa cho chặng đường tiếp theo: tiếp tục đổi mới, tự động hóa và tiên phong các giải pháp bao bì xanh, để di sản 25 năm hôm nay trở thành nền tảng cho một tương lai vững vàng hơn.</p>'
    ],
    link: 'https://ojitex.com.vn/vn/le-ky-niem-25-nam-hoat-dong-hanh-trinh-1-phan-4-the-ky-kien-tao-gia-tri.html'
  },
  {
    key: 'safety',
    tag: 'An toàn',
    date: '20.02.2025',
    read: '3 phút đọc',
    img: '/assets/images/news-safety.webp',
    imgAlt: 'Hội nghị an toàn OAP Safety Officers Meeting 2025 của Tập đoàn Oji Holdings',
    modalImgAlt: 'Cuộc họp Cán bộ an toàn OAP năm 2025 của Tập đoàn Oji Holdings',
    imgWidth: 1100,
    imgHeight: 733,
    mediaAriaLabel: 'Đọc bài: Cuộc họp Cán bộ an toàn OAP năm 2025',
    cardTitle: 'Cuộc họp Cán bộ an toàn OAP năm 2025: Nâng chuẩn an toàn, vững bước tương lai',
    modalTitle: 'Cuộc họp Cán bộ an toàn OAP năm 2025',
    excerpt: 'Ojitex Việt Nam đồng hành cùng các đơn vị trong Tập đoàn chia sẻ kinh nghiệm và định hướng an toàn năm 2025.',
    lead: 'Ngày 20/02/2025, Tập đoàn Oji Holdings tổ chức Cuộc họp Cán bộ An toàn OAP năm 2025 với sự tham gia của các đơn vị trong khu vực, bao gồm Ojitex Việt Nam.',
    body: [
      '<p>Chương trình nhằm đánh giá kết quả an toàn năm 2024 và thống nhất mục tiêu cho giai đoạn tiếp theo. Các cán bộ an toàn OAP cùng hội tụ, chia sẻ và kết nối để lan tỏa những thực hành tốt nhất trong toàn hệ thống.</p>',
      '<p><strong>Những nội dung trọng tâm:</strong> tổng kết tình hình tai nạn và công tác an toàn tại từng nhà máy; định hướng năm 2025 tập trung giảm thiểu rủi ro, chuẩn hóa quy trình và đẩy mạnh ứng dụng công nghệ trong quản lý an toàn; chia sẻ sáng kiến và mô hình an toàn hiệu quả giữa các đơn vị.</p>',
      '<p>Đại diện Ojitex Việt Nam đã báo cáo kết quả an toàn năm 2024, chia sẻ kinh nghiệm về giám sát an toàn định kỳ (Safety Patrol) và đề xuất giải pháp nâng cao nhận thức an toàn thông qua đào tạo trực quan.</p>',
      '<p>Cuộc họp thể hiện cam kết mạnh mẽ của toàn hệ thống OAP trong việc xây dựng môi trường làm việc an toàn – tuân thủ – bền vững. Ojitex Việt Nam sẽ tiếp tục triển khai các chương trình trọng tâm và cải tiến liên tục để đạt mục tiêu an toàn năm 2025.</p>'
    ],
    link: 'https://ojitex.com.vn/vn/cuoc-hop-can-bo-an-toan-oap-nam-2025.html'
  },
  {
    key: 'trip',
    tag: 'Văn hóa',
    date: '30.06.2025',
    read: '3 phút đọc',
    img: '/assets/images/news-trip.webp',
    imgAlt: 'Nhân viên Ojitex tham gia hoạt động teambuilding trên bãi biển Nha Trang',
    imgWidth: 1200,
    imgHeight: 800,
    mediaAriaLabel: 'Đọc bài: Hành trình gắn kết – Company Trip 2025',
    cardTitle: 'Hành trình gắn kết – Company Trip 2025',
    modalTitle: 'Hành trình gắn kết – Company Trip 2025',
    excerpt: 'Ba nhà máy Biên Hòa – Bình Dương – Long Thành cùng khởi hành đến Nha Trang, viết tiếp câu chuyện đoàn kết.',
    lead: 'Tháng 06/2025, các thành viên Ojitex tại ba nhà máy Biên Hòa – Bình Dương – Long Thành cùng khởi hành đến thành phố biển Nha Trang, viết tiếp câu chuyện đoàn kết của đại gia đình Ojitex.',
    body: [
      '<p>Sau một năm làm việc đầy nỗ lực, chuyến du lịch thường niên là dịp để mọi người nghỉ ngơi, thư giãn và gần nhau hơn sau những ngày tháng miệt mài. Ngay từ những phút đầu tiên, không khí rộn ràng đã theo suốt hành trình.</p>',
      '<p><strong>Team building trên bãi biển</strong> với các trò chơi vận động giúp rèn luyện tinh thần đồng đội và sự phối hợp nhịp nhàng. <strong>Gala dinner ấm cúng</strong> là nơi các phòng ban mang đến những tiết mục văn nghệ “cây nhà lá vườn” đầy sáng tạo, bất ngờ. Cả đoàn cũng có dịp khám phá vẻ đẹp thiên nhiên và văn hóa địa phương.</p>',
      '<blockquote>Điều đặc biệt nhất trong chuyến đi chính là sự gắn kết – khi mọi người hiểu nhau hơn, xóa bỏ khoảng cách giữa các phòng ban và cùng nhìn về những mục tiêu phía trước.</blockquote>',
      '<p>Với Ojitex, đây không chỉ là một hoạt động thường niên mà còn là minh chứng cho văn hóa doanh nghiệp: đoàn kết – sẻ chia – phát triển. Đó là nền tảng để công ty tiếp tục vững bước, chinh phục những mục tiêu lớn trong những năm tới.</p>'
    ],
    link: 'https://ojitex.com.vn/vn/hanh-trinh-gan-ket-company-trip-2025.html'
  }
];
