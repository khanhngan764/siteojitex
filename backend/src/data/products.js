/**
 * Product catalogue served by GET /api/products and GET /api/bootstrap.
 *
 * Categories mirror https://ojitex.com.vn/vn/san-pham.html (VI + EN names):
 *   1. Sản phẩm in Công nghệ cao RSC — 12 products
 *   2. Wrap around carton — 8 products
 *   3. Các sản phẩm Chuyên dụng khác — 16 products
 *   4. Các loại tấm sóng — 8 products (A, AA, AB, B, C, CB, E, EB)
 *
 * `key` is the stable identifier used by the product modal (#productModal)
 * and the quote prefill (`/lien-he?quote=<key>`). `en` holds the English
 * fields for the same product; the flat fields are Vietnamese.
 */
const CATEGORY_META = {
  rsc: {
    label: 'Sản phẩm in Công nghệ cao RSC',
    labelEn: 'RSC cartons',
    desc: 'Thùng carton RSC in flexo và preprint công nghệ cao, màu sắc sắc nét, tối ưu cho mọi ngành hàng.',
    descEn: 'RSC cartons with high-tech flexo and preprint printing — sharp colors, optimized for every industry.',
    tiles: ['#f1ebdd', '#f3e9e1', '#e9efe6', '#e7eef6']
  },
  wrap: {
    label: 'Wrap around carton',
    labelEn: 'Wrap around carton',
    desc: 'Bao bì liền mảnh ôm trọn sản phẩm, tiết kiệm vật liệu và tối ưu cho dây chuyền đóng gói tự động.',
    descEn: 'One-piece wrap-around packaging that hugs the product, saves material and suits automated packing lines.',
    tiles: ['#e9efe6', '#f1ebdd', '#e7eef6', '#f3e9e1']
  },
  special: {
    label: 'Các sản phẩm Chuyên dụng khác',
    labelEn: 'Special packaging product',
    desc: 'Vách ngăn, khay lót, pallet carton, hộp bế và các giải pháp bảo vệ hàng hóa thiết kế theo yêu cầu.',
    descEn: 'Partitions, trays, corrugated pallets, die-cut boxes and tailored protective packaging solutions.',
    tiles: ['#e7eff0', '#ede9dc', '#f2eadb', '#e9eee4']
  },
  flute: {
    label: 'Các loại tấm sóng',
    labelEn: 'Kinds of Flute',
    desc: 'Tấm sóng đơn và sóng đôi A, AA, AB, B, C, CB, E, EB — cắt theo quy cách, đáp ứng mọi yêu cầu kỹ thuật.',
    descEn: 'Single and double-wall flute sheets A, AA, AB, B, C, CB, E, EB — cut to size for every technical requirement.',
    tiles: ['#f1ebdd', '#ede9dc', '#e9eee4', '#f3e9e1']
  }
};

const defineProducts = (category, items) => {
  const meta = CATEGORY_META[category];
  return items.map((item, index) => ({
    category,
    catLabel: meta.label,
    catLabelEn: meta.labelEn,
    idx: String(index + 1).padStart(2, '0'),
    imgWidth: 300,
    imgHeight: 200,
    tile: meta.tiles[index % meta.tiles.length],
    ...item
  }));
};

export const products = [
  /* ---------------------------------------------------------------------- */
  /*  1. Sản phẩm in Công nghệ cao RSC (12)                                  */
  /* ---------------------------------------------------------------------- */
  ...defineProducts('rsc', [
    {
      key: 'rsc',
      title: 'Thùng carton RSC',
      img: '/assets/images/products/rsc-01.webp',
      imgAlt: 'Thùng carton RSC in flexo màu đỏ nổi bật',
      cardDesc: 'Thiết kế regular slotted tiêu chuẩn, in flexo sắc nét, tối ưu chi phí và bảo vệ hàng hóa.',
      tags: ['In flexo', '3–5 lớp'],
      desc: 'Thùng carton RSC (Regular Slotted Container) sở hữu kết cấu tiêu chuẩn với bốn nắp trên và dưới, giúp tối ưu vật liệu, dễ gấp dựng và tương thích với hầu hết hệ thống đóng gói tự động.',
      points: [
        'Kết cấu regular slotted cân bằng, dễ dàng xếp pallet và lưu kho',
        'Tối ưu chi phí vật liệu, công in và thời gian đóng gói',
        'In flexo sắc nét theo bộ nhận diện thương hiệu, có thể phủ chống ẩm'
      ],
      apps: ['Thực phẩm khô', 'Hóa mỹ phẩm', 'Hàng tiêu dùng', 'Điện tử nhỏ'],
      en: {
        title: 'RSC carton box',
        imgAlt: 'RSC carton box with vivid red flexo printing',
        cardDesc: 'Standard regular slotted design with sharp flexo printing — cost-efficient and protective.',
        tags: ['Flexo print', '3–5 ply'],
        desc: 'The RSC (Regular Slotted Container) uses a standard four-flap structure that optimizes material, folds and sets up easily, and runs smoothly on almost any automated packing line.',
        points: [
          'Balanced regular slotted structure, easy to palletize and store',
          'Lower material, printing and packing costs',
          'Sharp flexo printing for brand identity, with optional moisture coating'
        ],
        apps: ['Dry food', 'Home & personal care', 'Consumer goods', 'Small electronics']
      }
    },
    {
      key: 'rsc-02',
      title: 'Thùng carton RSC hàng tiêu dùng',
      img: '/assets/images/products/rsc-02.webp',
      imgAlt: 'Thùng carton RSC in flexo cho nước xả vải và hàng tiêu dùng',
      cardDesc: 'Bề mặt in nhiều màu rực rỡ, kết cấu chắc chắn cho hàng tiêu dùng nhanh đóng thùng số lượng lớn.',
      tags: ['In 4 màu', 'Chống ẩm'],
      desc: 'Thùng RSC dành cho nước xả, bột giặt và hàng tiêu dùng nhanh: bề mặt in flexo/preprint nhiều màu giúp thương hiệu nổi bật trên kệ, lớp giấy phủ chống ẩm bảo vệ sản phẩm trong kho và vận chuyển.',
      points: [
        'In flexo/preprint nhiều màu, đồng đều giữa các lô sản xuất',
        'Kết cấu chịu lực tốt cho đóng thùng và xếp pallet số lượng lớn',
        'Tùy chọn phủ chống ẩm cho khí hậu nóng ẩm'
      ],
      apps: ['Nước xả vải', 'Bột giặt', 'Hóa mỹ phẩm', 'Hàng gia dụng'],
      en: {
        title: 'RSC carton for consumer goods',
        imgAlt: 'RSC carton with flexo print for fabric softener and consumer goods',
        cardDesc: 'Vivid multi-color print and a sturdy build for high-volume fast-moving consumer goods.',
        tags: ['4-color print', 'Moisture-proof'],
        desc: 'An RSC built for fabric softener, detergent and FMCG: multi-color flexo/preprint makes the brand stand out on shelf, while a moisture-resistant liner protects the goods in storage and transit.',
        points: [
          'Multi-color flexo/preprint, consistent across production runs',
          'Strong construction for high-volume packing and pallet stacking',
          'Optional moisture-resistant coating for hot, humid climates'
        ],
        apps: ['Fabric softener', 'Detergent', 'Home & personal care', 'Household goods']
      }
    },
    {
      key: 'rsc-03',
      title: 'Thùng carton RSC bánh kẹo',
      img: '/assets/images/products/rsc-03.webp',
      imgAlt: 'Thùng carton RSC in nhiều màu cho bánh kẹo và snack',
      cardDesc: 'Màu in bắt mắt, nhận diện thương hiệu mạnh mẽ cho bánh kẹo, snack và quà tặng.',
      tags: ['Preprint', 'Màu sắc nổi bật'],
      desc: 'Thùng RSC cho bánh kẹo và snack được in công nghệ cao với độ phủ màu đồng đều, kết hợp kết cấu chắc chắn để bảo vệ sản phẩm giòn và giữ form hộp khi xếp pallet.',
      points: [
        'Màu in tươi sáng, tái hiện chính xác nhận diện thương hiệu',
        'Kết cấu chắc chắn, giữ form khi xếp chồng',
        'Linh hoạt quy cách cho từng dòng sản phẩm'
      ],
      apps: ['Bánh kẹo', 'Snack', 'Thực phẩm ăn liền', 'Quà tặng'],
      en: {
        title: 'RSC carton for confectionery',
        imgAlt: 'Multi-color RSC carton for candy and snacks',
        cardDesc: 'Eye-catching print and strong brand presence for candy, snacks and gift packs.',
        tags: ['Preprint', 'Vivid colors'],
        desc: 'High-tech printed RSC cartons for confectionery and snacks, with even ink coverage and a sturdy structure that protects crisp products and keeps boxes in shape when palletized.',
        points: [
          'Bright print that reproduces brand identity accurately',
          'Sturdy construction that holds shape when stacked',
          'Flexible sizes for every product line'
        ],
        apps: ['Confectionery', 'Snacks', 'Instant food', 'Gift packs']
      }
    },
    {
      key: 'rsc-04',
      title: 'Thùng carton RSC dầu ăn',
      img: '/assets/images/products/rsc-04.webp',
      imgAlt: 'Thùng carton RSC in flexo cho dầu ăn đóng chai',
      cardDesc: 'Chịu lực tốt, in sắc nét cho dầu ăn, gia vị và thực phẩm đóng chai.',
      tags: ['Chịu lực tốt', 'In flexo'],
      desc: 'Thùng RSC chuyên dụng cho dầu ăn và thực phẩm đóng chai, thiết kế vách và kích thước tối ưu để cố định chai lọ, hạn chế va đập và chịu tải trọng khi vận chuyển đường dài.',
      points: [
        'Kết cấu chịu tải tốt cho chai lọ nặng',
        'In flexo sắc nét theo thiết kế thương hiệu',
        'Có thể bổ sung vách ngăn, khay lót theo yêu cầu'
      ],
      apps: ['Dầu ăn', 'Gia vị', 'Thực phẩm đóng chai', 'Xuất khẩu'],
      en: {
        title: 'RSC carton for cooking oil',
        imgAlt: 'Flexo-printed RSC carton for bottled cooking oil',
        cardDesc: 'Strong load-bearing and sharp printing for cooking oil, seasonings and bottled foods.',
        tags: ['High strength', 'Flexo print'],
        desc: 'RSC cartons dedicated to cooking oil and bottled foods, with optimized walls and dimensions that hold bottles in place, reduce impact and carry loads over long distances.',
        points: [
          'Strong load-bearing structure for heavy bottles',
          'Sharp flexo printing for brand designs',
          'Optional partitions and inserts to fit your line'
        ],
        apps: ['Cooking oil', 'Seasonings', 'Bottled foods', 'Export']
      }
    },
    {
      key: 'rsc-05',
      title: 'Thùng carton RSC mỹ phẩm',
      img: '/assets/images/products/rsc-05.webp',
      imgAlt: 'Thùng carton RSC in sắc nét cho mỹ phẩm',
      cardDesc: 'Đồ họa tinh tế, bề mặt sạch đẹp cho mỹ phẩm và sản phẩm chăm sóc sắc đẹp.',
      tags: ['In offset', 'Thiết kế riêng'],
      desc: 'Thùng RSC cho mỹ phẩm và chăm sóc da được in ấn sắc nét với bảng màu chuẩn, bề mặt sạch đẹp, giúp sản phẩm giữ được cảm giác cao cấp ngay từ lớp bao bì bên ngoài.',
      points: [
        'Chất lượng in sắc nét, màu đặc chuẩn xác',
        'Bề mặt mịn, dễ phối hợp với các chi tiết gia công',
        'Quy cách linh hoạt cho từng bộ sản phẩm'
      ],
      apps: ['Mỹ phẩm', 'Chăm sóc da', 'Dược mỹ phẩm', 'Quà tặng'],
      en: {
        title: 'RSC carton for cosmetics',
        imgAlt: 'Sharply printed RSC carton for cosmetics',
        cardDesc: 'Refined graphics and a clean finish for cosmetics and beauty care products.',
        tags: ['Offset print', 'Custom design'],
        desc: 'RSC cartons for cosmetics and skincare with crisp printing and accurate colors, delivering a premium feel from the outer packaging inward.',
        points: [
          'Sharp print quality with accurate solid colors',
          'Smooth surface that pairs well with finishing details',
          'Flexible sizes for every product set'
        ],
        apps: ['Cosmetics', 'Skincare', 'Cosmeceuticals', 'Gift sets']
      }
    },
    {
      key: 'rsc-06',
      title: 'Thùng carton RSC trái cây sấy',
      img: '/assets/images/products/rsc-06.webp',
      imgAlt: 'Thùng carton RSC in nổi bật cho trái cây sấy',
      cardDesc: 'In ấn nổi bật, bảo vệ tốt cho trái cây sấy, nông sản và thực phẩm khô.',
      tags: ['In flexo', 'Hàng xuất khẩu'],
      desc: 'Thùng RSC cho trái cây sấy và nông sản chế biến, in màu nổi bật theo bộ nhận diện, kết cấu chắc chắn giúp hàng hóa giữ nguyên hình dạng trong quá trình lưu kho và xuất khẩu.',
      points: [
        'Đồ họa nổi bật, thu hút tại điểm bán',
        'Kết cấu bảo vệ tốt cho sản phẩm đóng gói mềm',
        'Đáp ứng tiêu chuẩn đóng gói xuất khẩu'
      ],
      apps: ['Trái cây sấy', 'Nông sản', 'Thực phẩm khô', 'Xuất khẩu'],
      en: {
        title: 'RSC carton for dried fruit',
        imgAlt: 'Vividly printed RSC carton for dried fruit',
        cardDesc: 'Bold printing and reliable protection for dried fruit, farm produce and dry foods.',
        tags: ['Flexo print', 'Export grade'],
        desc: 'RSC cartons for dried fruit and processed farm produce, printed in vivid brand colors with a sturdy structure that keeps goods in shape through storage and export.',
        points: [
          'Bold graphics that stand out at point of sale',
          'Protective structure for soft-packed products',
          'Meets export packaging requirements'
        ],
        apps: ['Dried fruit', 'Farm produce', 'Dry food', 'Export']
      }
    },
    {
      key: 'rsc-07',
      title: 'Thùng carton RSC cháo ăn liền',
      img: '/assets/images/products/rsc-07.webp',
      imgAlt: 'Thùng carton RSC in nhiều màu cho cháo ăn liền',
      cardDesc: 'In nhiều màu sắc nét, kết cấu gọn gàng cho cháo ăn liền và thực phẩm tiện lợi.',
      tags: ['Preprint 6 màu', 'An toàn thực phẩm'],
      desc: 'Thùng RSC cho cháo ăn liền và thực phẩm tiện lợi với chất lượng in cao cấp, bề mặt đồng đều và kết cấu tối ưu cho dây chuyền đóng gói tốc độ cao.',
      points: [
        'In ấn sắc nét, tái hiện chân thực hình ảnh sản phẩm',
        'Vật liệu an toàn, phù hợp tiếp xúc gián tiếp với thực phẩm',
        'Tối ưu cho đóng gói và phân phối siêu thị'
      ],
      apps: ['Cháo ăn liền', 'Thực phẩm ăn liền', 'Mì gói', 'Phân phối siêu thị'],
      en: {
        title: 'RSC carton for instant porridge',
        imgAlt: 'Multi-color RSC carton for instant porridge',
        cardDesc: 'Sharp multi-color printing and a neat build for instant porridge and convenience foods.',
        tags: ['6-color preprint', 'Food-safe'],
        desc: 'RSC cartons for instant porridge and convenience foods, featuring high-quality printing, an even surface and a structure optimized for high-speed packing lines.',
        points: [
          'Sharp print that shows product imagery faithfully',
          'Safe materials suitable for indirect food contact',
          'Optimized for packing and supermarket distribution'
        ],
        apps: ['Instant porridge', 'Instant food', 'Instant noodles', 'Supermarket distribution']
      }
    },
    {
      key: 'rsc-08',
      title: 'Thùng carton RSC thực phẩm ăn liền',
      img: '/assets/images/products/rsc-08.webp',
      imgAlt: 'Thùng carton RSC in flexo cho thực phẩm ăn liền',
      cardDesc: 'Bền chắc, in đẹp cho mì ăn liền, thực phẩm khô và hàng tiêu dùng số lượng lớn.',
      tags: ['In flexo', 'Khối lượng lớn'],
      desc: 'Thùng RSC cho thực phẩm ăn liền và hàng khô, được sản xuất với công suất lớn, chất lượng ổn định giữa các lô và khả năng chịu lực tốt khi xếp pallet.',
      points: [
        'Chất lượng đồng đều trên các đơn hàng lớn',
        'Chịu lực tốt khi xếp pallet và vận chuyển',
        'In flexo theo bộ nhận diện thương hiệu'
      ],
      apps: ['Mì ăn liền', 'Thực phẩm khô', 'Hàng tiêu dùng', 'Xuất khẩu'],
      en: {
        title: 'RSC carton for instant foods',
        imgAlt: 'Flexo-printed RSC carton for instant foods',
        cardDesc: 'Durable and well printed for instant noodles, dry foods and high-volume consumer goods.',
        tags: ['Flexo print', 'High volume'],
        desc: 'RSC cartons for instant foods and dry goods, produced at high capacity with consistent quality between runs and strong pallet-stacking performance.',
        points: [
          'Consistent quality across large orders',
          'Strong enough for pallet stacking and transport',
          'Flexo printing to match brand identity'
        ],
        apps: ['Instant noodles', 'Dry food', 'Consumer goods', 'Export']
      }
    },
    {
      key: 'rsc-09',
      title: 'Thùng carton RSC phở ăn liền',
      img: '/assets/images/products/rsc-09.webp',
      imgAlt: 'Thùng carton RSC in màu sắc nét cho phở ăn liền',
      cardDesc: 'Màu sắc sắc nét, nhận diện mạnh cho phở ăn liền và đặc sản đóng gói.',
      tags: ['Màu sắc sắc nét', 'Preprint'],
      desc: 'Thùng RSC cho phở ăn liền và đặc sản đóng gói, nổi bật với khả năng in chi tiết, màu sắc trung thực và kết cấu chắc chắn cho hành trình phân phối xa.',
      points: [
        'In chi tiết, màu sắc trung thực và bền đẹp',
        'Kết cấu chắc chắn cho vận chuyển đường dài',
        'Phù hợp cả kênh bán lẻ và xuất khẩu'
      ],
      apps: ['Phở ăn liền', 'Thực phẩm ăn liền', 'Bán lẻ', 'Xuất khẩu'],
      en: {
        title: 'RSC carton for instant pho',
        imgAlt: 'Sharply printed RSC carton for instant pho',
        cardDesc: 'Sharp colors and strong brand presence for instant pho and packaged specialties.',
        tags: ['Sharp colors', 'Preprint'],
        desc: 'RSC cartons for instant pho and packaged specialties, standing out with detailed printing, faithful colors and a sturdy build for long distribution routes.',
        points: [
          'Detailed printing with faithful, long-lasting colors',
          'Sturdy structure for long-distance transport',
          'Suitable for both retail and export channels'
        ],
        apps: ['Instant pho', 'Instant food', 'Retail', 'Export']
      }
    },
    {
      key: 'rsc-10',
      title: 'Thùng carton RSC sâm mật ong',
      img: '/assets/images/products/rsc-10.webp',
      imgAlt: 'Thùng carton RSC in chi tiết cho sâm mật ong',
      cardDesc: 'In chi tiết, chống ẩm tốt cho nước uống bổ dưỡng và quà tặng sức khỏe.',
      tags: ['In chi tiết', 'Chống ẩm'],
      desc: 'Thùng RSC cho sâm mật ong và nước uống bổ dưỡng, với bề mặt in chi tiết, lớp phủ chống ẩm và kết cấu bảo vệ chai lọ an toàn trong quá trình vận chuyển.',
      points: [
        'In chi tiết tem nhãn, hình ảnh sản phẩm',
        'Tùy chọn phủ chống ẩm cho kho lạnh và khí hậu ẩm',
        'Kết cấu bảo vệ chai lọ tối ưu'
      ],
      apps: ['Nước uống bổ dưỡng', 'Thực phẩm chức năng', 'Quà tặng sức khỏe', 'Bán lẻ'],
      en: {
        title: 'RSC carton for ginseng honey',
        imgAlt: 'Detailed RSC carton for ginseng honey drinks',
        cardDesc: 'Detailed printing and moisture protection for nutritious drinks and wellness gifts.',
        tags: ['Detailed print', 'Moisture-proof'],
        desc: 'RSC cartons for ginseng honey and nutritious drinks, with detailed printing, a moisture-resistant coating and a structure that protects bottles safely in transit.',
        points: [
          'Detailed label and product imagery printing',
          'Optional moisture coating for cold storage and humid climates',
          'Optimized structure that protects bottles'
        ],
        apps: ['Nutritious drinks', 'Health supplements', 'Wellness gifts', 'Retail']
      }
    },
    {
      key: 'rsc-11',
      title: 'Thùng carton RSC dầu mè',
      img: '/assets/images/products/rsc-11.webp',
      imgAlt: 'Thùng carton RSC in flexo cho dầu mè',
      cardDesc: 'Chống thấm, chịu lực tốt cho dầu mè, dầu thực vật và gia vị đóng chai.',
      tags: ['Chống thấm', 'Chịu lực tốt'],
      desc: 'Thùng RSC cho dầu mè và dầu thực vật, sử dụng giấy chịu lực kết hợp lớp chống thấm giúp bảo vệ chai lọ khỏi rò rỉ và va đập trong suốt hành trình.',
      points: [
        'Lớp chống thấm bảo vệ thùng khi chai lọ va chạm',
        'Chịu lực tốt cho xếp chồng và vận chuyển',
        'In nhãn hiệu rõ ràng, dễ nhận diện'
      ],
      apps: ['Dầu mè', 'Dầu thực vật', 'Gia vị', 'Thực phẩm'],
      en: {
        title: 'RSC carton for sesame oil',
        imgAlt: 'Flexo-printed RSC carton for sesame oil',
        cardDesc: 'Stain-resistant and strong for sesame oil, vegetable oil and bottled seasonings.',
        tags: ['Stain-resistant', 'High strength'],
        desc: 'RSC cartons for sesame and vegetable oil, combining high-strength board with a stain-resistant layer that shields bottles from leaks and impacts throughout the journey.',
        points: [
          'Stain-resistant layer protects the carton from bottle knocks',
          'Strong enough for stacking and transport',
          'Clear brand printing for easy recognition'
        ],
        apps: ['Sesame oil', 'Vegetable oil', 'Seasonings', 'Food']
      }
    },
    {
      key: 'rsc-12',
      title: 'Thùng carton RSC nước trái cây',
      img: '/assets/images/products/rsc-12.webp',
      imgAlt: 'Thùng carton RSC in 6 màu cho nước trái cây',
      cardDesc: 'In 6 màu rực rỡ, bảo vệ tốt cho nước trái cây, sinh tố và đồ uống đóng chai.',
      tags: ['In 6 màu', 'Hàng xuất khẩu'],
      desc: 'Thùng RSC cho nước trái cây và sinh tố, in 6 màu sắc nét với hình ảnh sản phẩm tươi mát, kết cấu chắc chắn đáp ứng đóng gói và xuất khẩu.',
      points: [
        'In 6 màu rực rỡ, tái hiện hình ảnh trái cây tươi',
        'Kết cấu chắc chắn cho chai lọ và lon nước',
        'Đáp ứng tiêu chuẩn xuất khẩu'
      ],
      apps: ['Nước trái cây', 'Sinh tố', 'Đồ uống đóng chai', 'Xuất khẩu'],
      en: {
        title: 'RSC carton for fruit juice',
        imgAlt: '6-color RSC carton for fruit juice',
        cardDesc: 'Vivid 6-color printing and solid protection for fruit juice, smoothies and bottled drinks.',
        tags: ['6-color print', 'Export grade'],
        desc: 'RSC cartons for fruit juice and smoothies, printed in vivid 6-color graphics with fresh product imagery and a sturdy structure built for packing and export.',
        points: [
          'Vivid 6-color print that captures fresh fruit imagery',
          'Sturdy structure for bottles and cans',
          'Meets export requirements'
        ],
        apps: ['Fruit juice', 'Smoothies', 'Bottled drinks', 'Export']
      }
    }
  ]),

  /* ---------------------------------------------------------------------- */
  /*  2. Wrap around carton (8)                                              */
  /* ---------------------------------------------------------------------- */
  ...defineProducts('wrap', [
    {
      key: 'wrap',
      title: 'Wrap around trà xanh',
      img: '/assets/images/products/wrap-01.webp',
      imgAlt: 'Wrap around carton cho trà xanh đóng hộp',
      cardDesc: 'Bao bì liền mảnh ôm trọn sản phẩm, tiết kiệm vật liệu và tối ưu đóng gói tự động.',
      tags: ['Một mảnh', 'Tiết kiệm vật liệu'],
      desc: 'Wrap around carton một mảnh được cắt rập chính xác, bao trọn sản phẩm bằng một lớp carton duy nhất — tiết kiệm vật liệu, giảm thao tác dựng hộp và phù hợp dây chuyền đóng gói tự động.',
      points: [
        'Thiết kế một mảnh, giảm vật liệu thừa và thao tác dựng hộp',
        'Phù hợp đóng gói tốc độ cao, tiết kiệm nhân công và diện tích kho',
        'Kết hợp in flexo, bế và khe cài theo yêu cầu'
      ],
      apps: ['Trà xanh', 'Nước giải khát', 'Đóng gói tự động', 'Siêu thị'],
      en: {
        title: 'Wrap around carton for green tea',
        imgAlt: 'Wrap around carton for boxed green tea',
        cardDesc: 'One-piece wrap that hugs the product, saves material and suits automated packing.',
        tags: ['One-piece', 'Material-saving'],
        desc: 'A one-piece wrap-around carton, precisely die-cut to wrap the product in a single sheet — saving material, reducing box-making steps and running smoothly on automated lines.',
        points: [
          'One-piece design cuts waste and manual box setup',
          'Suits high-speed packing, saving labor and warehouse space',
          'Flexo printing, die-cutting and locking tabs to order'
        ],
        apps: ['Green tea', 'Beverages', 'Automated packing', 'Supermarkets']
      }
    },
    {
      key: 'wrap-02',
      title: 'Wrap around bia lon',
      img: '/assets/images/products/wrap-02.webp',
      imgAlt: 'Wrap around carton cho bia lon',
      cardDesc: 'In ấn cao cấp, chịu lực tốt cho bia lon và đồ uống có cồn.',
      tags: ['In ấn cao cấp', 'Chịu lực tốt'],
      desc: 'Wrap around cho bia lon với bề mặt in ấn cao cấp, màu sắc bắt mắt và kết cấu chịu lực tốt giúp bảo vệ lon khỏi va đập, giữ form khi xếp chồng và vận chuyển.',
      points: [
        'In ấn cao cấp, màu sắc bền đẹp',
        'Kết cấu chịu lực cho lon nước và xếp chồng',
        'Tối ưu cho dây chuyền đóng gói tốc độ cao'
      ],
      apps: ['Bia lon', 'Nước giải khát', 'Đồ uống có cồn', 'Xuất khẩu'],
      en: {
        title: 'Wrap around carton for canned beer',
        imgAlt: 'Wrap around carton for canned beer',
        cardDesc: 'Premium printing and strong load-bearing for canned beer and alcoholic drinks.',
        tags: ['Premium print', 'High strength'],
        desc: 'Wrap-around cartons for canned beer with premium printing, eye-catching colors and a strong structure that protects cans from impact and keeps shape through stacking and transport.',
        points: [
          'Premium printing with long-lasting colors',
          'Load-bearing structure for cans and stacking',
          'Optimized for high-speed packing lines'
        ],
        apps: ['Canned beer', 'Beverages', 'Alcoholic drinks', 'Export']
      }
    },
    {
      key: 'wrap-03',
      title: 'Wrap around trà hộp',
      img: '/assets/images/products/wrap-03.webp',
      imgAlt: 'Wrap around carton cho trà hộp',
      cardDesc: 'In flexo sắc nét, thiết kế riêng cho trà hộp và trà túi lọc.',
      tags: ['In flexo', 'Thiết kế riêng'],
      desc: 'Wrap around cho trà hộp và trà túi lọc, thiết kế theo đúng quy cách sản phẩm với cửa sổ hoặc khe cài tùy chọn, giúp sản phẩm vừa khít và nổi bật trên kệ.',
      points: [
        'Thiết kế riêng theo kích thước từng hộp trà',
        'In flexo sắc nét, đồng đều màu sắc',
        'Có thể bổ sung cửa sổ, khe cài theo yêu cầu'
      ],
      apps: ['Trà hộp', 'Trà túi lọc', 'Thực phẩm khô', 'Bán lẻ'],
      en: {
        title: 'Wrap around carton for boxed tea',
        imgAlt: 'Wrap around carton for boxed tea',
        cardDesc: 'Sharp flexo printing and custom design for boxed tea and tea bags.',
        tags: ['Flexo print', 'Custom design'],
        desc: 'Wrap-around cartons for boxed tea and tea bags, designed to the exact product format with optional windows or locking tabs so the pack fits snugly and stands out on shelf.',
        points: [
          'Custom design for each tea box size',
          'Sharp flexo printing with even colors',
          'Optional windows and locking tabs'
        ],
        apps: ['Boxed tea', 'Tea bags', 'Dry food', 'Retail']
      }
    },
    {
      key: 'wrap-04',
      title: 'Wrap around sữa đậu nành',
      img: '/assets/images/products/wrap-04.webp',
      imgAlt: 'Wrap around carton cho sữa đậu nành',
      cardDesc: 'Đóng gói tự động, tiết kiệm vật liệu cho sữa đậu nành và nước uống dinh dưỡng.',
      tags: ['Đóng gói tự động', 'Tiết kiệm vật liệu'],
      desc: 'Wrap around cho sữa đậu nành và nước uống dinh dưỡng, thiết kế một mảnh giúp dây chuyền đóng gói vận hành trơn tru, giảm vật liệu và tăng tốc độ hoàn thiện sản phẩm.',
      points: [
        'Vận hành ổn định trên dây chuyền tự động',
        'Giảm lượng carton sử dụng cho mỗi đơn vị sản phẩm',
        'Bảo vệ tốt cho chai, hộp và lon nước'
      ],
      apps: ['Sữa đậu nành', 'Nước uống dinh dưỡng', 'Đồ uống đóng hộp', 'Siêu thị'],
      en: {
        title: 'Wrap around carton for soy milk',
        imgAlt: 'Wrap around carton for soy milk packs',
        cardDesc: 'Automated packing and material savings for soy milk and nutritious drinks.',
        tags: ['Automated packing', 'Material-saving'],
        desc: 'Wrap-around cartons for soy milk and nutritious drinks: a one-piece design that keeps automated lines running smoothly, uses less material and speeds up finishing.',
        points: [
          'Runs reliably on automated lines',
          'Less carton material per unit',
          'Good protection for bottles, cartons and cans'
        ],
        apps: ['Soy milk', 'Nutritious drinks', 'Canned drinks', 'Supermarkets']
      }
    },
    {
      key: 'wrap-05',
      title: 'Wrap around trà thảo mộc',
      img: '/assets/images/products/wrap-05.webp',
      imgAlt: 'Wrap around carton cho trà thảo mộc',
      cardDesc: 'Thiết kế một mảnh, in sắc nét cho trà thảo mộc và nước giải khát.',
      tags: ['Một mảnh', 'In sắc nét'],
      desc: 'Wrap around cho trà thảo mộc với kết cấu một mảnh chắc chắn, bề mặt in sắc nét giúp tái hiện trọn vẹn câu chuyện thương hiệu và bảo vệ sản phẩm khi vận chuyển.',
      points: [
        'Kết cấu một mảnh, dễ dàng thay đổi quy cách',
        'In sắc nét, màu sắc nổi bật',
        'Bảo vệ sản phẩm tốt khi vận chuyển'
      ],
      apps: ['Trà thảo mộc', 'Trà xanh', 'Nước giải khát', 'Xuất khẩu'],
      en: {
        title: 'Wrap around carton for herbal tea',
        imgAlt: 'Wrap around carton for herbal tea packs',
        cardDesc: 'One-piece design and sharp printing for herbal tea and beverages.',
        tags: ['One-piece', 'Sharp print'],
        desc: 'Wrap-around cartons for herbal tea with a sturdy one-piece structure and sharp printing that tells the brand story while protecting the goods in transit.',
        points: [
          'One-piece structure that adapts easily to new sizes',
          'Sharp, vivid printing',
          'Reliable product protection in transit'
        ],
        apps: ['Herbal tea', 'Green tea', 'Beverages', 'Export']
      }
    },
    {
      key: 'wrap-06',
      title: 'Wrap around nước tinh khiết',
      img: '/assets/images/products/wrap-06.webp',
      imgAlt: 'Wrap around carton cho nước tinh khiết đóng chai',
      cardDesc: 'Chống ẩm, vận hành tốc độ cao cho nước tinh khiết và nước khoáng.',
      tags: ['Chống ẩm', 'Vận hành tốc độ cao'],
      desc: 'Wrap around cho nước tinh khiết và nước khoáng đóng chai, kết cấu chắc chắn chịu được trọng lượng chai và tốc độ đóng gói cao, bề mặt xử lý chống ẩm giúp thùng luôn bền đẹp.',
      points: [
        'Chịu tải tốt cho các pack chai nước',
        'Xử lý chống ẩm, hạn chế mềm thùng',
        'Vận hành êm ở tốc độ đóng gói cao'
      ],
      apps: ['Nước tinh khiết', 'Nước khoáng', 'Đồ uống đóng chai', 'Siêu thị'],
      en: {
        title: 'Wrap around carton for purified water',
        imgAlt: 'Wrap around carton for bottled purified water',
        cardDesc: 'Moisture protection and high-speed runs for purified and mineral water.',
        tags: ['Moisture-proof', 'High speed'],
        desc: 'Wrap-around cartons for bottled purified and mineral water, strong enough to carry multi-packs at high packing speeds, with a moisture-resistant treatment that keeps packs looking good.',
        points: [
          'Strong enough for multi-packs of water bottles',
          'Moisture-resistant treatment limits softening',
          'Runs smoothly at high packing speeds'
        ],
        apps: ['Purified water', 'Mineral water', 'Bottled drinks', 'Supermarkets']
      }
    },
    {
      key: 'wrap-07',
      title: 'Wrap around nước tăng lực',
      img: '/assets/images/products/wrap-07.webp',
      imgAlt: 'Wrap around carton cho nước tăng lực',
      cardDesc: 'In ấn nổi bật, chống va đập cho nước tăng lực và nước uống bổ dưỡng.',
      tags: ['In ấn nổi bật', 'Chống va đập'],
      desc: 'Wrap around cho nước tăng lực và nước uống bổ dưỡng, với màu in nổi bật cùng kết cấu chống va đập giúp bảo vệ chai thủy tinh và lon kim loại an toàn.',
      points: [
        'Thiết kế nổi bật, dễ nhận diện trên kệ',
        'Kết cấu chống va đập cho chai và lon',
        'Đáp ứng dây chuyền đóng gói công suất lớn'
      ],
      apps: ['Nước tăng lực', 'Nước uống bổ dưỡng', 'Đồ uống đóng chai', 'Xuất khẩu'],
      en: {
        title: 'Wrap around carton for energy drinks',
        imgAlt: 'Wrap around carton for energy drinks',
        cardDesc: 'Bold print and impact protection for energy drinks and nutritious beverages.',
        tags: ['Bold print', 'Impact protection'],
        desc: 'Wrap-around cartons for energy drinks and nutritious beverages, with bold print and an impact-resistant structure that protects glass bottles and metal cans.',
        points: [
          'Standout design that is easy to spot on shelf',
          'Impact protection for bottles and cans',
          'Built for high-capacity packing lines'
        ],
        apps: ['Energy drinks', 'Nutritious drinks', 'Bottled drinks', 'Export']
      }
    },
    {
      key: 'wrap-08',
      title: 'Wrap around nước giải khát',
      img: '/assets/images/products/wrap-08.webp',
      imgAlt: 'Wrap around carton cho nước giải khát đóng lon',
      cardDesc: 'In ấn cao cấp, chống ẩm cho nước giải khát, bia lon và đồ uống có cồn.',
      tags: ['In ấn cao cấp', 'Chống ẩm'],
      desc: 'Wrap around cho nước giải khát và đồ uống có cồn, bề mặt in cao cấp, lớp xử lý chống ẩm và kết cấu vững chắc giúp sản phẩm luôn nguyên vẹn từ nhà máy đến tay người tiêu dùng.',
      points: [
        'In ấn cao cấp, màu sắc trung thực',
        'Chống ẩm, hạn chế biến dạng khi trời ẩm',
        'Kết cấu vững chắc cho vận chuyển và trưng bày'
      ],
      apps: ['Nước giải khát', 'Đồ uống có cồn', 'Bia lon', 'Xuất khẩu'],
      en: {
        title: 'Wrap around carton for soft drinks',
        imgAlt: 'Wrap around carton for canned soft drinks',
        cardDesc: 'Premium printing and moisture resistance for soft drinks, canned beer and alcoholic beverages.',
        tags: ['Premium print', 'Moisture-proof'],
        desc: 'Wrap-around cartons for soft drinks and alcoholic beverages, with premium printing, a moisture-resistant treatment and a solid structure that keeps products intact from factory to consumer.',
        points: [
          'Premium printing with faithful colors',
          'Moisture resistance limits warping in humid weather',
          'Solid structure for transport and display'
        ],
        apps: ['Soft drinks', 'Alcoholic drinks', 'Canned beer', 'Export']
      }
    }
  ]),

  /* ---------------------------------------------------------------------- */
  /*  3. Các sản phẩm Chuyên dụng khác (16)                                  */
  /* ---------------------------------------------------------------------- */
  ...defineProducts('special', [
    {
      key: 'partition',
      title: 'Vách ngăn carton',
      img: '/assets/images/products/special-01.webp',
      imgAlt: 'Vách ngăn carton nhiều ngăn xếp gọn',
      cardDesc: 'Vách ngăn nhiều ngăn xếp gọn, cố định từng sản phẩm và tối ưu không gian thùng.',
      tags: ['Cắt bế chính xác', 'Tái sử dụng'],
      desc: 'Vách ngăn carton được cắt bế chính xác thành nhiều ngăn, xếp gọn khi chưa sử dụng và bung nhanh khi lắp đặt, giúp cố định từng sản phẩm, hạn chế va chạm và tối ưu không gian bên trong thùng.',
      points: [
        'Cắt bế chính xác, các ngăn khớp khít và chắc chắn',
        'Xếp phẳng gọn gàng, tiết kiệm chi phí lưu kho',
        'Tùy chỉnh số ngăn theo kích thước sản phẩm'
      ],
      apps: ['Chai lọ', 'Thủy tinh', 'Thiết bị', 'Giỏ quà'],
      en: {
        title: 'Corrugated partitions',
        imgAlt: 'Multi-cell corrugated partitions folded flat',
        cardDesc: 'Multi-cell partitions that fold flat, hold each item in place and optimize box space.',
        tags: ['Precision die-cut', 'Reusable'],
        desc: 'Precision die-cut corrugated partitions form multiple cells, pack flat before use and pop open quickly on the line — securing every item, reducing knocks and making the most of box space.',
        points: [
          'Precision die-cut cells fit tightly and securely',
          'Folds flat for lower storage costs',
          'Custom cell counts to suit product dimensions'
        ],
        apps: ['Bottles', 'Glassware', 'Devices', 'Gift baskets']
      }
    },
    {
      key: 'tray',
      title: 'Khay carton nắp liền',
      img: '/assets/images/products/special-02.webp',
      imgAlt: 'Khay carton nắp liền màu kraft',
      cardDesc: 'Nắp liền thân thiện, dễ lắp ráp và bảo vệ sản phẩm gọn gàng.',
      tags: ['Nắp liền', 'Dễ lắp ráp'],
      desc: 'Khay carton nắp liền được bế từ một tấm carton duy nhất, gấp dựng nhanh mà không cần keo dán, mang lại giải pháp đóng gói gọn gàng, dễ mở và thân thiện với môi trường.',
      points: [
        'Nắp liền một mảnh, không cần keo dán',
        'Gấp dựng nhanh, tiện lợi cho đóng gói thủ công',
        'Bề mặt kraft tự nhiên, dễ in nhận diện'
      ],
      apps: ['Thực phẩm', 'Nông sản', 'Bánh kẹo', 'Bán lẻ'],
      en: {
        title: 'Tuck-top corrugated tray',
        imgAlt: 'Kraft corrugated tray with attached lid',
        cardDesc: 'Attached lid, easy setup and neat protection for your products.',
        tags: ['Attached lid', 'Easy setup'],
        desc: 'A die-cut tray with an attached lid made from a single corrugated sheet, folding up quickly without glue for neat, easy-open and eco-friendly packaging.',
        points: [
          'One-piece attached lid, no glue needed',
          'Folds up quickly for convenient manual packing',
          'Natural kraft surface, easy to brand'
        ],
        apps: ['Food', 'Farm produce', 'Confectionery', 'Retail']
      }
    },
    {
      key: 'tray-white',
      title: 'Khay carton trắng đục lỗ',
      img: '/assets/images/products/special-03.webp',
      imgAlt: 'Khay carton trắng đục lỗ cho nông sản',
      cardDesc: 'Bề mặt trắng sạch, đục lỗ theo yêu cầu cho thực phẩm tươi và nông sản.',
      tags: ['Bề mặt trắng', 'Đục lỗ theo yêu cầu'],
      desc: 'Khay carton trắng đục lỗ giúp lưu thông không khí, thoát ẩm tốt và tạo vẻ ngoài sạch sẽ, chuyên nghiệp cho thực phẩm tươi, trái cây và nông sản trưng bày tại siêu thị.',
      points: [
        'Bề mặt trắng sạch, làm nổi bật màu sản phẩm',
        'Đục lỗ thông khí theo yêu cầu',
        'Kết cấu chắc chắn, dễ xếp chồng'
      ],
      apps: ['Thực phẩm tươi', 'Nông sản', 'Trái cây', 'Siêu thị'],
      en: {
        title: 'White perforated corrugated tray',
        imgAlt: 'White perforated corrugated tray for fresh produce',
        cardDesc: 'Clean white surface and custom perforations for fresh food and farm produce.',
        tags: ['White surface', 'Custom perforation'],
        desc: 'White perforated corrugated trays improve airflow and moisture release while giving fresh food, fruit and produce a clean, professional look on supermarket shelves.',
        points: [
          'Clean white surface that makes product colors pop',
          'Ventilation holes perforated to order',
          'Sturdy build that stacks easily'
        ],
        apps: ['Fresh food', 'Farm produce', 'Fruit', 'Supermarkets']
      }
    },
    {
      key: 'divider',
      title: 'Vách chèn răng lược',
      img: '/assets/images/products/special-04.webp',
      imgAlt: 'Vách chèn carton răng lược',
      cardDesc: 'Vách chèn răng lược giữ chai lọ, linh kiện thẳng hàng và chống xô lệch.',
      tags: ['Bế răng lược', 'Chống xô lệch'],
      desc: 'Vách chèn răng lược được bế các khe hở đều nhau để giữ từng chai, lọ hoặc linh kiện thẳng hàng, ngăn chúng va vào nhau và xô lệch trong quá trình vận chuyển.',
      points: [
        'Khe bế đều, giữ sản phẩm cố định',
        'Giảm va chạm và hư hỏng bề mặt',
        'Tùy chỉnh bước răng theo kích thước sản phẩm'
      ],
      apps: ['Chai lọ', 'Linh kiện', 'Đồ uống', 'Vận chuyển'],
      en: {
        title: 'Comb-style corrugated divider',
        imgAlt: 'Comb-style corrugated divider insert',
        cardDesc: 'Comb divider that keeps bottles and parts aligned and prevents shifting.',
        tags: ['Comb die-cut', 'Anti-shift'],
        desc: 'Comb-style dividers are die-cut with evenly spaced slots that hold each bottle, jar or part in line, stopping items from knocking or shifting during transport.',
        points: [
          'Evenly cut slots keep products fixed in place',
          'Reduces collisions and surface damage',
          'Slot pitch customized to product size'
        ],
        apps: ['Bottles', 'Parts', 'Beverages', 'Transport']
      }
    },
    {
      key: 'round-pad',
      title: 'Đế lót carton tròn',
      img: '/assets/images/products/special-05.webp',
      imgAlt: 'Đế lót carton tròn cho bánh và quà tặng',
      cardDesc: 'Định hình tròn vững chắc, chống trầy xước cho bánh kem, bánh ngọt và quà tặng.',
      tags: ['Định hình tròn', 'Chống trầy xước'],
      desc: 'Đế lót carton tròn được bế chính xác theo đường kính sản phẩm, tạo bệ đỡ phẳng và chắc chắn cho bánh kem, bánh ngọt hoặc đồ thủ công, đồng thời chống trầy xước bề mặt.',
      points: [
        'Bề mặt phẳng, sạch, bảo vệ sản phẩm',
        'Cắt theo đường kính và số lớp yêu cầu',
        'Dễ dàng kết hợp với hộp bánh và khay trưng bày'
      ],
      apps: ['Bánh kem', 'Bánh ngọt', 'Đồ thủ công', 'Quà tặng'],
      en: {
        title: 'Round corrugated cake pad',
        imgAlt: 'Round corrugated pads for cakes and gifts',
        cardDesc: 'Sturdy round base that protects cakes, pastries and gifts from scratches.',
        tags: ['Round cut', 'Scratch protection'],
        desc: 'Round corrugated pads are die-cut to the product diameter, creating a flat, sturdy base for cakes, pastries and crafts while protecting surfaces from scratches.',
        points: [
          'Flat, clean surface protects the product',
          'Cut to the requested diameter and ply',
          'Pairs easily with cake boxes and display trays'
        ],
        apps: ['Cakes', 'Pastries', 'Crafts', 'Gifts']
      }
    },
    {
      key: 'display',
      title: 'Easy Display',
      img: '/assets/images/products/special-06.webp',
      imgAlt: 'Hộp trưng bày Easy Display để bàn có lỗ lấy hàng',
      cardDesc: 'Hộp trưng bày để bàn mở nhanh, đục lỗ lấy hàng tiện lợi, thu hút ánh nhìn tại điểm bán.',
      tags: ['Trưng bày POSM', 'Mở nhanh'],
      desc: 'Easy Display là giải pháp trưng bày để bàn với kết cấu bế thông minh: mở nắp là sản phẩm hiển thị ngay, các lỗ tròn giúp lấy hàng dễ dàng và giữ sản phẩm ổn định trong suốt thời gian bày bán.',
      points: [
        'Mở hộp là trưng bày, tiết kiệm thao tác cho nhân viên',
        'Đục lỗ lấy hàng và khóa nắp thông minh',
        'In offset/flexo sắc nét theo nhận diện thương hiệu'
      ],
      apps: ['Bánh kẹo', 'Snack', 'Mỹ phẩm', 'Quầy thu ngân'],
      en: {
        title: 'Easy Display',
        imgAlt: 'Easy Display countertop display box with dispensing holes',
        cardDesc: 'Countertop display box that opens fast and dispenses easily — eye-catching at point of sale.',
        tags: ['POSM display', 'Quick open'],
        desc: 'Easy Display is a countertop display solution with smart die-cut construction: open the lid and the products are on show, while round openings make dispensing easy and keep contents stable while on display.',
        points: [
          'Opens straight into a display, saving staff time',
          'Dispensing holes and smart locking lid',
          'Sharp offset/flexo printing for brand identity'
        ],
        apps: ['Confectionery', 'Snacks', 'Cosmetics', 'Checkout counters']
      }
    },
    {
      key: 'flat-box',
      title: 'Hộp carton gấp phẳng',
      img: '/assets/images/products/special-07.webp',
      imgAlt: 'Hộp carton gấp phẳng màu kraft',
      cardDesc: 'Gấp phẳng gọn gàng, tiết kiệm kho và lắp dựng nhanh cho nhiều loại hàng hóa.',
      tags: ['Gấp phẳng', 'Tiết kiệm kho'],
      desc: 'Hộp carton gấp phẳng được bế và cấn rãnh sẵn, giao ở dạng phẳng để tiết kiệm diện tích kho, khi cần chỉ việc gấp dựng nhanh chóng mà vẫn đảm bảo kết cấu vững chắc.',
      points: [
        'Vận chuyển và lưu kho dạng phẳng, tiết kiệm diện tích',
        'Gấp dựng nhanh, không cần dụng cụ',
        'Kết cấu chắc chắn sau khi dựng'
      ],
      apps: ['Nông sản', 'Thực phẩm khô', 'Hàng thủ công', 'Bán lẻ'],
      en: {
        title: 'Flat-fold corrugated box',
        imgAlt: 'Flat-fold kraft corrugated box',
        cardDesc: 'Folds flat for compact storage and sets up quickly for all kinds of goods.',
        tags: ['Flat-fold', 'Space-saving'],
        desc: 'Flat-fold boxes are die-cut and creased, shipped flat to save warehouse space, and fold up in seconds while keeping a sturdy structure when erected.',
        points: [
          'Ships and stores flat to save space',
          'Sets up quickly without tools',
          'Sturdy once assembled'
        ],
        apps: ['Farm produce', 'Dry food', 'Handicrafts', 'Retail']
      }
    },
    {
      key: 'white-box',
      title: 'Hộp carton trắng bế',
      img: '/assets/images/products/special-08.webp',
      imgAlt: 'Hộp carton trắng bế theo bản vẽ',
      cardDesc: 'Bề mặt trắng sạch, bế theo bản vẽ cho mỹ phẩm, dược phẩm và thiết bị nhỏ.',
      tags: ['Bề mặt trắng', 'Bế theo bản vẽ'],
      desc: 'Hộp carton trắng bế được sản xuất theo bản vẽ riêng, bề mặt trắng mịn giúp việc in ấn và gia công hoàn thiện nổi bật, phù hợp cho mỹ phẩm, dược phẩm và thiết bị nhỏ.',
      points: [
        'Bề mặt trắng mịn, dễ in và gia công',
        'Bế theo bản vẽ, khớp chính xác với sản phẩm',
        'Tùy chọn cán màng, ép kim, UV'
      ],
      apps: ['Mỹ phẩm', 'Dược phẩm', 'Thiết bị nhỏ', 'Quà tặng'],
      en: {
        title: 'White die-cut carton box',
        imgAlt: 'White die-cut carton box made to drawing',
        cardDesc: 'Clean white surface die-cut to your drawing for cosmetics, pharma and small devices.',
        tags: ['White surface', 'Die-cut to drawing'],
        desc: 'White die-cut cartons are made to individual drawings, with a smooth white surface that showcases printing and finishing — ideal for cosmetics, pharma and small devices.',
        points: [
          'Smooth white surface, easy to print and finish',
          'Die-cut to drawing for a precise product fit',
          'Optional lamination, foil stamping and spot UV'
        ],
        apps: ['Cosmetics', 'Pharmaceuticals', 'Small devices', 'Gifts']
      }
    },
    {
      key: 'corner',
      title: 'Nẹp góc bảo vệ',
      img: '/assets/images/products/special-09.webp',
      imgAlt: 'Nẹp góc bảo vệ bằng carton',
      cardDesc: 'Bảo vệ góc hàng hóa, chịu lực tốt khi xếp pallet và vận chuyển đường dài.',
      tags: ['Bảo vệ góc', 'Chịu lực tốt'],
      desc: 'Nẹp góc bảo vệ được làm từ carton nhiều lớp, ôm chặt các cạnh và góc kiện hàng để chống móp, rách và biến dạng khi xiết dây đai, xếp pallet hoặc vận chuyển đường dài.',
      points: [
        'Bảo vệ góc và cạnh kiện hàng hiệu quả',
        'Chịu lực tốt khi xiết dây đai và xếp chồng',
        'Cắt theo chiều dài yêu cầu, dễ sử dụng'
      ],
      apps: ['Nội thất', 'Máy móc', 'Xuất khẩu', 'Pallet hóa'],
      en: {
        title: 'Corrugated corner protectors',
        imgAlt: 'Corrugated corner protectors',
        cardDesc: 'Protects package corners and carries loads well when palletizing and shipping long distances.',
        tags: ['Corner protection', 'High strength'],
        desc: 'Multi-ply corrugated corner protectors hug the edges and corners of a load to prevent crushing, tearing and warping when strapping, palletizing or shipping long distances.',
        points: [
          'Effectively protects load corners and edges',
          'Stands up to strapping and stacking loads',
          'Cut to the required length, easy to apply'
        ],
        apps: ['Furniture', 'Machinery', 'Export', 'Palletizing']
      }
    },
    {
      key: 'slip-sheet',
      title: 'Tấm lót slip sheet',
      img: '/assets/images/products/special-10.webp',
      imgAlt: 'Tấm lót slip sheet bằng carton',
      cardDesc: 'Thay thế pallet gỗ, ngăn lớp và bảo vệ bề mặt hàng hóa khi xếp pallet.',
      tags: ['Thay thế pallet', 'Tái chế 100%'],
      desc: 'Tấm lót slip sheet là giải pháp thay thế pallet gỗ truyền thống: mỏng nhẹ, dễ tái chế, giúp ngăn cách các lớp hàng, bảo vệ bề mặt sản phẩm và tối ưu chi phí kho vận.',
      points: [
        'Thay thế pallet gỗ, giảm chi phí và trọng lượng',
        'Ngăn lớp, chống trầy xước bề mặt hàng hóa',
        'Vật liệu carton tái chế, dễ xử lý sau sử dụng'
      ],
      apps: ['Xếp pallet', 'Ngăn lớp', 'Bảo vệ bề mặt', 'Kho vận'],
      en: {
        title: 'Corrugated slip sheet',
        imgAlt: 'Corrugated slip sheet layer pad',
        cardDesc: 'Replaces wooden pallets, separates layers and protects product surfaces when palletizing.',
        tags: ['Pallet alternative', '100% recyclable'],
        desc: 'Corrugated slip sheets are a lightweight alternative to wooden pallets: thin, easily recyclable and ideal for separating layers, protecting product surfaces and cutting logistics costs.',
        points: [
          'Replaces wooden pallets, cutting cost and weight',
          'Separates layers and prevents surface scratches',
          'Recyclable corrugated material, easy to dispose of'
        ],
        apps: ['Palletizing', 'Layer separation', 'Surface protection', 'Logistics']
      }
    },
    {
      key: 'heavy',
      title: 'Pallet carton chịu lực',
      img: '/assets/images/products/special-11.webp',
      imgAlt: 'Pallet carton chịu lực cho hàng nặng và xuất khẩu',
      cardDesc: 'Pallet carton nhẹ mà chắc, chịu tải lớn, thay thế pallet gỗ khi xuất khẩu.',
      tags: ['Chịu tải lớn', 'Xuất khẩu'],
      desc: 'Pallet carton chịu lực được cấu tạo từ các lớp carton sóng dày và chân đỡ vững chắc, có thể thay thế pallet gỗ nhờ trọng lượng nhẹ, không cần hun trùng và dễ tái chế khi xuất khẩu.',
      points: [
        'Kết cấu nhiều lớp chịu tải trọng lớn, chống biến dạng',
        'Trọng lượng nhẹ, không cần hun trùng khi xuất khẩu',
        'Tùy chỉnh kích thước và số chân đỡ theo tải trọng'
      ],
      apps: ['Máy móc', 'Hàng công nghiệp nặng', 'Xuất khẩu', 'Kho bãi'],
      en: {
        title: 'Heavy-duty corrugated pallet',
        imgAlt: 'Heavy-duty corrugated pallet for heavy goods and export',
        cardDesc: 'Light yet strong corrugated pallet with high load capacity, replacing wood for export.',
        tags: ['High load', 'Export'],
        desc: 'Heavy-duty corrugated pallets combine thick corrugated layers and solid feet to replace wooden pallets — lightweight, exempt from fumigation and easy to recycle for export shipments.',
        points: [
          'Multi-layer construction carries heavy loads without warping',
          'Lightweight and no fumigation needed for export',
          'Custom sizes and foot counts to suit the load'
        ],
        apps: ['Machinery', 'Heavy industrial goods', 'Export', 'Warehousing']
      }
    },
    {
      key: 'fitment',
      title: 'Khung chèn carton bế',
      img: '/assets/images/products/special-12.webp',
      imgAlt: 'Khung chèn carton bế định vị sản phẩm',
      cardDesc: 'Khung chèn bế chính xác, định vị sản phẩm bên trong thùng và giảm chấn hiệu quả.',
      tags: ['Bế chính xác', 'Định vị sản phẩm'],
      desc: 'Khung chèn carton bế được thiết kế theo biên dạng sản phẩm, tạo khung đỡ bên trong thùng giúp định vị chắc chắn, giảm chấn và bảo vệ các chi tiết dễ vỡ.',
      points: [
        'Định vị sản phẩm chắc chắn bên trong thùng',
        'Giảm chấn, bảo vệ chi tiết dễ vỡ',
        'Thiết kế theo biên dạng sản phẩm của bạn'
      ],
      apps: ['Điện tử', 'Gia dụng', 'Thiết bị', 'Linh kiện'],
      en: {
        title: 'Die-cut corrugated fitment',
        imgAlt: 'Die-cut corrugated fitment frame',
        cardDesc: 'Precision die-cut fitment that locates the product inside the box and absorbs shock.',
        tags: ['Precision die-cut', 'Product locating'],
        desc: 'Die-cut corrugated fitments are shaped to your product, forming an inner frame that holds it firmly, absorbs shock and protects fragile components.',
        points: [
          'Holds the product firmly inside the box',
          'Absorbs shock and protects fragile parts',
          'Designed around your product profile'
        ],
        apps: ['Electronics', 'Home appliances', 'Devices', 'Components']
      }
    },
    {
      key: 'diecut-box',
      title: 'Hộp carton bế bo góc',
      img: '/assets/images/products/special-13.webp',
      imgAlt: 'Hộp carton bế bo góc mềm mại',
      cardDesc: 'Đường bo góc mềm mại, thiết kế riêng cho sản phẩm cao cấp và quà tặng.',
      tags: ['Bo góc mềm mại', 'Thiết kế riêng'],
      desc: 'Hộp carton bế bo góc được xử lý đường cắt bo tròn tinh tế, tạo cảm giác mềm mại và cao cấp khi cầm nắm, rất phù hợp cho mỹ phẩm, thực phẩm cao cấp và quà tặng.',
      points: [
        'Bo góc mềm mại, an toàn khi cầm nắm',
        'Thiết kế riêng theo kích thước và phong cách thương hiệu',
        'Kết cấu chắc chắn, dễ lắp ráp'
      ],
      apps: ['Mỹ phẩm', 'Thực phẩm cao cấp', 'Quà tặng', 'Điện tử'],
      en: {
        title: 'Rounded die-cut carton box',
        imgAlt: 'Rounded die-cut carton box with soft corners',
        cardDesc: 'Soft rounded corners and custom design for premium products and gift packs.',
        tags: ['Rounded corners', 'Custom design'],
        desc: 'Rounded die-cut cartons feature a finely finished rounded cut that feels soft and premium in hand — ideal for cosmetics, premium foods and gift sets.',
        points: [
          'Rounded corners that feel soft and safe to hold',
          'Custom design to match size and brand style',
          'Sturdy construction that is easy to assemble'
        ],
        apps: ['Cosmetics', 'Premium food', 'Gifts', 'Electronics']
      }
    },
    {
      key: 'box-insert',
      title: 'Hộp carton chia ngăn',
      img: '/assets/images/products/special-14.webp',
      imgAlt: 'Hộp carton chia ngăn với vách chèn liền',
      cardDesc: 'Vách chèn liền mạch chia ngăn, chống va đập cho chai lọ và thiết bị.',
      tags: ['Vách chèn liền', 'Chống va đập'],
      desc: 'Hộp carton chia ngăn có vách chèn liền giúp cố định từng sản phẩm trong khoang riêng, ngăn chúng va đập vào nhau và tạo sự gọn gàng, chuyên nghiệp khi mở hộp.',
      points: [
        'Vách chèn liền mạch, lắp ráp nhanh',
        'Mỗi sản phẩm nằm trong khoang riêng, an toàn',
        'Tùy chỉnh số ngăn và kích thước khoang'
      ],
      apps: ['Chai lọ', 'Đèn LED', 'Thiết bị', 'Quà tặng doanh nghiệp'],
      en: {
        title: 'Partitioned carton box',
        imgAlt: 'Corrugated box with integrated partitions',
        cardDesc: 'Integrated partitions create separate compartments and protect bottles and devices from impact.',
        tags: ['Integrated inserts', 'Impact protection'],
        desc: 'Partitioned carton boxes use integrated dividers to hold each product in its own compartment, preventing items from knocking together and creating a neat, professional unboxing.',
        points: [
          'Integrated dividers that assemble quickly',
          'Each product sits safely in its own cell',
          'Custom cell counts and compartment sizes'
        ],
        apps: ['Bottles', 'LED lights', 'Devices', 'Corporate gifts']
      }
    },
    {
      key: 'handle-box',
      title: 'Thùng carton lỗ tay',
      img: '/assets/images/products/special-15.webp',
      imgAlt: 'Thùng carton lỗ tay tiện lợi',
      cardDesc: 'Lỗ tay tiện lợi, chịu lực tốt cho hàng tiêu dùng và vận chuyển.',
      tags: ['Lỗ tay tiện lợi', 'Chịu lực tốt'],
      desc: 'Thùng carton lỗ tay được đục lỗ khoét gọn gàng, giúp cầm nắm và di chuyển dễ dàng, kết cấu giấy chịu lực đảm bảo an toàn cho hàng tiêu dùng, thực phẩm và đồ gia dụng.',
      points: [
        'Lỗ tay khoét gọn, cầm nắm thoải mái',
        'Kết cấu chịu lực tốt tại vị trí tay cầm',
        'In nhận diện thương hiệu theo yêu cầu'
      ],
      apps: ['Hàng tiêu dùng', 'Thực phẩm', 'Đồ gia dụng', 'Vận chuyển'],
      en: {
        title: 'Carton box with handle cutout',
        imgAlt: 'Carton box with convenient handle cutout',
        cardDesc: 'Convenient handle cutout and strong build for consumer goods and transport.',
        tags: ['Handle cutout', 'High strength'],
        desc: 'Carton boxes with neatly cut handle openings are easy to carry and move, while the load-bearing board keeps consumer goods, food and household items safe.',
        points: [
          'Neatly cut handles for comfortable carrying',
          'Strong construction around the handle area',
          'Custom brand printing available'
        ],
        apps: ['Consumer goods', 'Food', 'Household items', 'Transport']
      }
    },
    {
      key: 'printed-box',
      title: 'Thùng carton in theo yêu cầu',
      img: '/assets/images/products/special-16.webp',
      imgAlt: 'Thùng carton in ấn theo yêu cầu cho thiết bị',
      cardDesc: 'In theo thiết kế, bảo vệ thiết bị và linh kiện chắc chắn trong vận chuyển.',
      tags: ['In theo thiết kế', 'Bảo vệ thiết bị'],
      desc: 'Thùng carton in theo yêu cầu được thiết kế riêng cho thiết bị, điện tử và phụ tùng, kết hợp in ấn sắc nét với kết cấu bảo vệ nhiều lớp để hàng hóa luôn an toàn.',
      points: [
        'In ấn theo đúng bản vẽ và nhận diện thương hiệu',
        'Kết cấu bảo vệ nhiều lớp cho thiết bị',
        'Tùy chọn vách ngăn, khay lót và tem niêm phong'
      ],
      apps: ['Điện tử', 'Điện gia dụng', 'Máy móc', 'Phụ tùng'],
      en: {
        title: 'Custom printed carton box',
        imgAlt: 'Custom printed carton box for devices',
        cardDesc: 'Printed to your design and built to protect devices and parts in transit.',
        tags: ['Custom print', 'Device protection'],
        desc: 'Custom printed cartons are designed for devices, electronics and spare parts, combining sharp printing with a multi-layer protective structure to keep goods safe.',
        points: [
          'Printed exactly to your artwork and brand identity',
          'Multi-layer protective structure for devices',
          'Optional partitions, inserts and security seals'
        ],
        apps: ['Electronics', 'Home appliances', 'Machinery', 'Spare parts']
      }
    }
  ]),

  /* ---------------------------------------------------------------------- */
  /*  4. Các loại tấm sóng (8)                                               */
  /* ---------------------------------------------------------------------- */
  ...defineProducts('flute', [
    {
      key: 'flute-a',
      title: 'Sóng A',
      img: '/assets/images/products/flute-a.webp',
      imgAlt: 'Tấm sóng A',
      cardDesc: 'Sóng đơn khổ lớn, lớp đệm dày, bảo vệ tốt cho hàng dễ vỡ và hàng nhẹ.',
      tags: ['Sóng đơn', 'Đệm tốt'],
      desc: 'Tấm sóng A có chiều cao sóng lớn, khả năng đàn hồi và chống va đập tốt, phù hợp làm thùng cho hàng nhẹ, dễ vỡ hoặc cần lớp đệm dày.',
      points: [
        'Chiều cao sóng lớn, đệm tốt',
        'Phù hợp hàng dễ vỡ, hàng nhẹ',
        'Cắt theo kích thước yêu cầu'
      ],
      apps: ['Hàng dễ vỡ', 'Thủy tinh', 'Nông sản', 'Đóng gói nhẹ'],
      en: {
        title: 'A Flute Sheet',
        imgAlt: 'A flute corrugated sheet',
        cardDesc: 'Large single-wall flute with a thick cushioning layer for fragile and light goods.',
        tags: ['Single wall', 'Cushioning'],
        desc: 'A-flute sheets have a tall flute profile with good spring-back and impact absorption — ideal for cartons holding light, fragile goods or needing a thick cushioning layer.',
        points: [
          'Tall flute profile for strong cushioning',
          'Suits fragile and light goods',
          'Cut to the required size'
        ],
        apps: ['Fragile goods', 'Glassware', 'Farm produce', 'Light packing']
      }
    },
    {
      key: 'flute-aa',
      title: 'Sóng AA',
      img: '/assets/images/products/flute-aa.webp',
      imgAlt: 'Tấm sóng AA',
      cardDesc: 'Sóng đôi AA dày dặn, chịu lực nén và xếp chồng vượt trội cho hàng nặng.',
      tags: ['Sóng đôi', 'Chịu tải lớn'],
      desc: 'Tấm sóng AA gồm hai lớp sóng A kết hợp, tạo độ dày và độ cứng vượt trội, chịu lực nén và xếp chồng tốt cho hàng nặng, hàng công nghiệp và xuất khẩu.',
      points: [
        'Hai lớp sóng A, độ dày và độ cứng cao',
        'Chịu lực nén và xếp chồng vượt trội',
        'Phù hợp hàng nặng và xuất khẩu'
      ],
      apps: ['Hàng nặng', 'Máy móc', 'Xuất khẩu', 'Kho bãi'],
      en: {
        title: 'AA Flute Sheet',
        imgAlt: 'AA double-wall corrugated sheet',
        cardDesc: 'Thick double-wall AA flute with outstanding compression and stacking strength for heavy loads.',
        tags: ['Double wall', 'High load'],
        desc: 'AA flute sheets combine two A-flute layers for outstanding thickness and stiffness, with strong compression and stacking performance for heavy goods, industrial loads and export.',
        points: [
          'Two A-flute layers for high thickness and stiffness',
          'Outstanding compression and stacking strength',
          'Made for heavy goods and export'
        ],
        apps: ['Heavy goods', 'Machinery', 'Export', 'Warehousing']
      }
    },
    {
      key: 'flute-ab',
      title: 'Sóng AB',
      img: '/assets/images/products/flute-ab.webp',
      imgAlt: 'Tấm sóng AB',
      cardDesc: 'Kết hợp sóng A và B, cân bằng giữa đệm và chịu lực, phổ biến cho thùng xuất khẩu.',
      tags: ['Sóng đôi', 'Cân bằng'],
      desc: 'Tấm sóng AB kết hợp một lớp sóng A và một lớp sóng B, mang lại sự cân bằng giữa khả năng đệm và chịu lực, là lựa chọn phổ biến cho thùng xuất khẩu và hàng tiêu dùng.',
      points: [
        'Kết hợp sóng A và B, cân bằng đệm và chịu lực',
        'Bề mặt phẳng, thuận lợi cho in ấn',
        'Phù hợp thùng xuất khẩu và hàng tiêu dùng'
      ],
      apps: ['Thùng xuất khẩu', 'Thực phẩm', 'Hàng tiêu dùng', 'Kho vận'],
      en: {
        title: 'AB Flute Sheet',
        imgAlt: 'AB double-wall corrugated sheet',
        cardDesc: 'Combines A and B flutes, balancing cushioning and strength — popular for export cartons.',
        tags: ['Double wall', 'Balanced'],
        desc: 'AB flute sheets combine an A-flute layer with a B-flute layer, balancing cushioning and load-bearing strength — a popular choice for export cartons and consumer goods.',
        points: [
          'A and B flute combination balances cushioning and strength',
          'Flat surface that prints well',
          'Suits export cartons and consumer goods'
        ],
        apps: ['Export cartons', 'Food', 'Consumer goods', 'Logistics']
      }
    },
    {
      key: 'flute-b',
      title: 'Sóng B',
      img: '/assets/images/products/flute-b.webp',
      imgAlt: 'Tấm sóng B',
      cardDesc: 'Sóng đơn với bề mặt phẳng, chịu lực nén tốt, phù hợp thùng in nhiều màu.',
      tags: ['Sóng đơn', 'Bề mặt phẳng'],
      desc: 'Tấm sóng B có chiều cao sóng thấp hơn sóng A, tạo bề mặt phẳng và đẹp, chịu lực nén tốt, rất phù hợp cho thùng in nhiều màu và sản phẩm bán lẻ.',
      points: [
        'Bề mặt phẳng, in ấn sắc nét',
        'Chịu lực nén tốt',
        'Phù hợp thùng in nhiều màu, bán lẻ'
      ],
      apps: ['Thùng in nhiều màu', 'Hàng tiêu dùng', 'Bánh kẹo', 'Bán lẻ'],
      en: {
        title: 'B Flute Sheet',
        imgAlt: 'B flute corrugated sheet',
        cardDesc: 'Single-wall flute with a flat surface and good compression strength for multi-color cartons.',
        tags: ['Single wall', 'Flat surface'],
        desc: 'B-flute sheets have a lower flute profile than A, creating a flat, attractive surface with good compression strength — ideal for multi-color printed cartons and retail products.',
        points: [
          'Flat surface for sharp printing',
          'Good compression strength',
          'Ideal for multi-color cartons and retail'
        ],
        apps: ['Multi-color cartons', 'Consumer goods', 'Confectionery', 'Retail']
      }
    },
    {
      key: 'flute-c',
      title: 'Sóng C',
      img: '/assets/images/products/flute-c.webp',
      imgAlt: 'Tấm sóng C',
      cardDesc: 'Sóng đơn đa dụng, cân bằng giữa độ dày và độ bền cho thùng vận chuyển.',
      tags: ['Sóng đơn', 'Đa dụng'],
      desc: 'Tấm sóng C có chiều cao trung gian giữa sóng A và B, cân bằng tốt giữa độ dày, khả năng chịu lực và trọng lượng, là lựa chọn đa dụng cho thùng vận chuyển.',
      points: [
        'Cân bằng giữa độ dày và độ bền',
        'Phù hợp thùng vận chuyển phổ thông',
        'Dễ dàng cắt theo quy cách'
      ],
      apps: ['Thùng vận chuyển', 'Thực phẩm', 'Hàng tiêu dùng', 'Kho vận'],
      en: {
        title: 'C Flute Sheet',
        imgAlt: 'C flute corrugated sheet',
        cardDesc: 'Versatile single-wall flute balancing thickness and strength for shipping cartons.',
        tags: ['Single wall', 'Versatile'],
        desc: 'C-flute sheets sit between A and B in height, balancing thickness, strength and weight — a versatile choice for shipping cartons.',
        points: [
          'Balances thickness and strength',
          'Suits standard shipping cartons',
          'Easily cut to size'
        ],
        apps: ['Shipping cartons', 'Food', 'Consumer goods', 'Logistics']
      }
    },
    {
      key: 'flute-cb',
      title: 'Sóng CB',
      img: '/assets/images/products/flute-cb.webp',
      imgAlt: 'Tấm sóng CB',
      cardDesc: 'Kết hợp sóng C và B, chịu lực cao, bề mặt ổn định cho hàng xuất khẩu.',
      tags: ['Sóng đôi', 'Chịu lực cao'],
      desc: 'Tấm sóng CB kết hợp sóng C và sóng B, tăng cường khả năng chịu lực và độ ổn định bề mặt, phù hợp cho hàng xuất khẩu, điện tử và hàng tiêu dùng giá trị.',
      points: [
        'Hai lớp sóng C và B, chịu lực cao',
        'Bề mặt ổn định, dễ in ấn',
        'Phù hợp hàng xuất khẩu, điện tử'
      ],
      apps: ['Hàng xuất khẩu', 'Điện tử', 'Hàng tiêu dùng', 'Kho bãi'],
      en: {
        title: 'CB Flute Sheet',
        imgAlt: 'CB double-wall corrugated sheet',
        cardDesc: 'Combines C and B flutes for high strength and a stable surface for export goods.',
        tags: ['Double wall', 'High strength'],
        desc: 'CB flute sheets combine C and B flutes to boost load capacity and surface stability — suited to export goods, electronics and higher-value consumer products.',
        points: [
          'Two layers of C and B flutes for high strength',
          'Stable surface that prints easily',
          'Suits export goods and electronics'
        ],
        apps: ['Export goods', 'Electronics', 'Consumer goods', 'Warehousing']
      }
    },
    {
      key: 'flute-e',
      title: 'Sóng E',
      img: '/assets/images/products/flute-e.webp',
      imgAlt: 'Tấm sóng E',
      cardDesc: 'Sóng mỏng, bề mặt mịn, in sắc nét cho hộp bán lẻ và sản phẩm nhỏ.',
      tags: ['Sóng mỏng', 'In sắc nét'],
      desc: 'Tấm sóng E có chiều cao sóng thấp, mỏng và nhẹ với bề mặt mịn, cho chất lượng in sắc nét, phù hợp cho hộp bán lẻ, mỹ phẩm và thực phẩm đóng gói nhỏ.',
      points: [
        'Mỏng, nhẹ, tiết kiệm không gian',
        'Bề mặt mịn, in ấn sắc nét',
        'Phù hợp hộp bán lẻ, sản phẩm nhỏ'
      ],
      apps: ['Hộp bán lẻ', 'Mỹ phẩm', 'Thực phẩm', 'Hàng điện tử nhỏ'],
      en: {
        title: 'E Flute Sheet',
        imgAlt: 'E flute corrugated sheet',
        cardDesc: 'Thin flute with a smooth surface and sharp print for retail boxes and small products.',
        tags: ['Thin flute', 'Sharp print'],
        desc: 'E-flute sheets have a low flute profile — thin, light and smooth — delivering sharp print quality for retail boxes, cosmetics and small packaged foods.',
        points: [
          'Thin, light and space-saving',
          'Smooth surface for sharp printing',
          'Ideal for retail boxes and small products'
        ],
        apps: ['Retail boxes', 'Cosmetics', 'Food', 'Small electronics']
      }
    },
    {
      key: 'flute-eb',
      title: 'Sóng EB',
      img: '/assets/images/products/flute-eb.webp',
      imgAlt: 'Tấm sóng EB',
      cardDesc: 'Kết hợp sóng E và B, vừa bền vừa gọn nhẹ cho hàng điện tử, hàng giá trị cao.',
      tags: ['Sóng đôi', 'Gọn nhẹ'],
      desc: 'Tấm sóng EB kết hợp sóng E mịn và sóng B chắc chắn, tạo độ bền cao trong kết cấu gọn nhẹ, phù hợp cho điện tử, hàng giá trị cao và hộp quà.',
      points: [
        'Kết hợp sóng E và B, bền mà gọn',
        'Bề mặt đẹp, phù hợp in cao cấp',
        'Bảo vệ tốt cho điện tử, hàng giá trị cao'
      ],
      apps: ['Điện tử', 'Hàng giá trị cao', 'Hộp quà', 'Bán lẻ'],
      en: {
        title: 'EB Flute Sheet',
        imgAlt: 'EB double-wall corrugated sheet',
        cardDesc: 'Combines E and B flutes — strong yet compact for electronics and high-value goods.',
        tags: ['Double wall', 'Compact'],
        desc: 'EB flute sheets combine smooth E flute with sturdy B flute for high strength in a compact build — ideal for electronics, high-value goods and gift boxes.',
        points: [
          'E and B flute combination: strong yet compact',
          'Attractive surface for premium printing',
          'Protects electronics and high-value goods well'
        ],
        apps: ['Electronics', 'High-value goods', 'Gift boxes', 'Retail']
      }
    }
  ])
];

/** Categories in the same order as the Ojitex product page. */
export const productCategories = Object.keys(CATEGORY_META).map((key) => {
  const meta = CATEGORY_META[key];
  return {
    key,
    label: meta.label,
    labelEn: meta.labelEn,
    desc: meta.desc,
    descEn: meta.descEn,
    count: products.filter((product) => product.category === key).length
  };
});

/** Filter chips rendered above the grouped grid (counts match the catalogue). */
export const productFilters = [
  { key: 'all', label: 'Tất cả', labelEn: 'All', count: products.length },
  ...productCategories.map((category) => ({
    key: category.key,
    label: category.label,
    labelEn: category.labelEn,
    count: category.count
  }))
];
