/**
 * Member network served by GET /api/members and GET /api/bootstrap.
 * `region` is either "south" or "north"; map dots use percentages on the
 * illustrated 1000x1000 Vietnam map.
 */
export const members = [
  {
    idx: '01',
    region: 'south',
    tag: 'Trụ sở chính',
    tagVariant: 'key',
    name: 'Công ty TNHH Ojitex (Việt Nam)',
    address: 'Số 12, Đường 9A, KCN Biên Hòa II, P. Trấn Biên, TP. Đồng Nai',
    stats: [
      { label: 'Hoạt động từ', value: '2000' },
      { label: 'Diện tích', value: '42.000 m²' },
      { label: 'Công suất', value: '66 triệu m²/năm' }
    ],
    phone: '02513 835 800',
    phoneHref: 'tel:02513835800',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Ojitex%20Vietnam%20Bien%20Hoa%20II'
  },
  {
    idx: '02',
    region: 'south',
    tag: '100% điện xanh',
    tagVariant: 'green',
    name: 'Chi nhánh Ojitex Bình Dương',
    address: 'Số 26 VSIP II-A, Đường số 27, KCN Việt Nam – Singapore II-A, P. Vĩnh Tân, TP. Hồ Chí Minh',
    stats: [
      { label: 'Hoạt động từ', value: '2016' },
      { label: 'Diện tích', value: '80.000 m²' },
      { label: 'Công suất', value: '84 triệu m²/năm' }
    ],
    phone: '02743 803 030',
    phoneHref: 'tel:02743803030',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Ojitex%20Binh%20Duong%20VSIP%20II-A'
  },
  {
    idx: '03',
    region: 'south',
    tag: 'Tự động hóa',
    tagVariant: 'blue',
    name: 'Chi nhánh Ojitex Long Thành',
    address: 'Lô H, KCN Lộc An – Bình Sơn, Xã Long An, TP. Đồng Nai',
    stats: [
      { label: 'Hoạt động từ', value: '2022' },
      { label: 'Diện tích', value: '80.000 m²' },
      { label: 'Công suất', value: '120 triệu m²/năm' }
    ],
    phone: '02513 685 190',
    phoneHref: 'tel:02513685190',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Ojitex%20Long%20Thanh'
  },
  {
    idx: '04',
    region: 'south',
    tag: 'Thành viên liên kết',
    tagVariant: '',
    name: 'Công ty TNHH Bao Bì United',
    address: 'Lô A5-1, Khu A5, Đường D4, KCN Tân Phú Trung, Xã Củ Chi, TP. Hồ Chí Minh',
    note: 'Nhà máy bao bì offset chuyên dụng, hoàn thiện các giải pháp hộp giấy cao cấp cho khách hàng trong và ngoài nước.',
    phone: '02837 157 102',
    phoneHref: 'tel:02837157102',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Bao%20Bi%20United%20Tan%20Phu%20Trung%20Cu%20Chi'
  },
  {
    idx: '05',
    region: 'north',
    tag: 'Nhà máy miền Bắc',
    tagVariant: 'blue',
    name: 'Công ty TNHH Ojitex Hải Phòng',
    address: 'Lô B-1, 2, 7, 8 KCN Nhật Bản – Hải Phòng, P. Hồng An, TP. Hải Phòng',
    note: 'Cơ sở sản xuất bao bì gợn sóng trọng điểm phục vụ khu vực phía Bắc, kết nối trực tiếp với cụm công nghiệp FDI tại Hải Phòng.',
    phone: '02253 743 020',
    phoneHref: 'tel:02253743020',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Ojitex%20Hai%20Phong'
  },
  {
    idx: '06',
    region: 'north',
    tag: 'Chi nhánh',
    tagVariant: '',
    name: 'Chi nhánh Ojitex Hải Phòng tại Bắc Ninh',
    address: 'Số 102, Đường Hữu Nghị, KCN đô thị & dịch vụ VSIP Bắc Ninh, P. Từ Sơn, Tỉnh Bắc Ninh',
    note: 'Đặt tại trung tâm công nghiệp điện tử phía Bắc, rút ngắn thời gian cung ứng và đồng hành cùng khách hàng trong từng đơn hàng.',
    phone: '02223 906 120',
    phoneHref: 'tel:02223906120',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Ojitex%20Bac%20Ninh%20VSIP'
  },
  {
    idx: '07',
    region: 'north',
    tag: 'Chi nhánh',
    tagVariant: '',
    name: 'Chi nhánh Ojitex Hải Phòng tại Hà Nam',
    address: 'Lô CN07, KCN hỗ trợ Đồng Văn III, P. Đồng Văn, Tỉnh Ninh Bình',
    note: 'Mở rộng năng lực phục vụ các doanh nghiệp công nghệ và chế biến tại khu vực đồng bằng sông Hồng.',
    phone: '02263 580 300',
    phoneHref: 'tel:02263580300',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Ojitex%20Ha%20Nam%20Dong%20Van%20III'
  },
  {
    idx: '08',
    region: 'north',
    tag: 'Chi nhánh',
    tagVariant: '',
    name: 'Chi nhánh Ojitex Hải Phòng tại Vĩnh Phúc',
    address: 'Lô D-8, KCN Thăng Long (Vĩnh Phúc), Xã Bình Xuyên, Tỉnh Phú Thọ',
    note: 'Kết nối chuỗi cung ứng bao bì cho các nhà máy ô tô, xe máy và điện tử tại vùng kinh tế trọng điểm phía Bắc.',
    phone: '02113 899 311',
    phoneHref: 'tel:02113899311',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Ojitex%20Vinh%20Phuc%20Thang%20Long'
  }
];

export const mapDots = [
  { region: 'south', x: '55.7%', y: '79.1%', title: 'Ojitex Biên Hòa' },
  { region: 'south', x: '54.6%', y: '78.5%', title: 'Ojitex Bình Dương' },
  { region: 'south', x: '56.6%', y: '80.1%', title: 'Ojitex Long Thành' },
  { region: 'south', x: '53.7%', y: '79.0%', title: 'Bao Bì United' },
  { region: 'north', x: '54.8%', y: '20.2%', title: 'Ojitex Hải Phòng' },
  { region: 'north', x: '50.8%', y: '18.3%', title: 'Chi nhánh Bắc Ninh' },
  { region: 'north', x: '50.4%', y: '22.1%', title: 'Chi nhánh Hà Nam' },
  { region: 'north', x: '48.6%', y: '17.6%', title: 'Chi nhánh Vĩnh Phúc' }
];

export const mapClusters = [
  {
    region: 'north',
    count: '04',
    title: 'Miền Bắc',
    subtitle: 'Hải Phòng · Bắc Ninh · Hà Nam · Vĩnh Phúc'
  },
  {
    region: 'south',
    count: '04',
    title: 'Miền Nam',
    subtitle: 'Biên Hòa · Bình Dương · Long Thành · Củ Chi'
  }
];

export const mapLegend = [
  { value: '07', label: 'Nhà máy bao bì gợn sóng' },
  { value: '01', label: 'Nhà máy bao bì offset' },
  { value: '01', label: 'Chi nhánh phân phối miền Trung' }
];
