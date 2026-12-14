// ===== Hằng số và dữ liệu cố định =====
const N = 6, BLOCKS_PER_DAY = 20, MAX_SCOOPS = 3;       // MAX_SCOOPS: số viên tối đa trên mỗi cây kem
const MIN_CUSTOMERS = 5, MAX_CUSTOMERS = 10;            // số khách mỗi ngày ngẫu nhiên trong khoảng này
const OPEN_HOUR = 8, CLOSE_HOUR = 21;        // giờ mở cửa, giờ đóng cửa tối đa
const GAP_MIN = 10, GAP_MAX = 60;             // số phút khách tiếp theo đến sau khách trước
const MIN_PER_SCOOP = 2, MIN_PER_DELIVER = 3; // phút để múc 1 viên, phút để giao kem
const MAX_CONES = 4;                                   // mỗi khách gọi tối đa 4 cây kem
const PRICE_PER_SCOOP = 10, PRICE_TOPPING = 5;

// img: đường dẫn ảnh riêng của bạn (vd "assets/dau.png"). Để trống thì dùng hình vẽ sẵn.
const INGREDIENTS = [
  null,
  { name: "Dâu",       color: "#ec637e", img: "" },
  { name: "Socola",    color: "#7a4a35", img: "" },
  { name: "Vani",      color: "#f2e2a4", img: "" },
  { name: "Matcha",    color: "#8fbf5a", img: "" },
  { name: "Xoài",      color: "#f5a623", img: "" },
  { name: "Bạc Hà",    color: "#23f5e4", img: "" },
  { name: "Khoai Môn", color: "#9c73fb", img: "" },
  { name: "Bơ",        color: "#4baf2f", img: "" },
  { name: "Dưa Hấu",   color: "#ff505c", img: "" },
];
const TOPPINGS = [null, { name: "Cốm Màu", img: "" }, { name: "Cherry", img: "" }, { name: "Hạt", img: "" }, { name: "Oreo", img: "" }, { name: "Bánh Quế", img: "" }, { name: "Sợi Dừa", img: "" } ];

// Mỗi cấp mở khóa những vị kem và topping nào (số = vị trí trong 2 mảng trên)
const LEVELS = [
  null,
  { cost: 0,   flavors: [1, 2, 3],       toppings: [] },
  { cost: 100,  flavors: [1, 2, 3],    toppings: [1] },
  { cost: 200, flavors: [1, 2, 3, 4], toppings: [1, 2] },
  { cost: 300, flavors: [1, 2, 3, 4, 5], toppings: [1, 2] },
  { cost: 450, flavors: [1, 2, 3, 4, 5, 6], toppings: [1, 2, 3] },
  { cost: 500, flavors: [1, 2, 3, 4, 5, 6], toppings: [1, 2, 3, 4] },
  { cost: 600, flavors: [1, 2, 3, 4, 5, 6, 7], toppings: [1, 2, 3, 4] },
  { cost: 750, flavors: [1, 2, 3, 4, 5, 6, 7, 8], toppings: [1, 2, 3, 4, 5] },
  { cost: 850, flavors: [1, 2, 3, 4, 5, 6, 7, 8, 9], toppings: [1, 2, 3, 4, 5] },
  { cost: 1000, flavors: [1, 2, 3, 4, 5, 6, 7, 8, 9], toppings: [1, 2, 3, 4, 5, 6] },
];

// Khách hàng: nếu CUSTOMER_IMAGES có ảnh (vd ["assets/c1.png"]) thì dùng ảnh, không thì dùng emoji
const CUSTOMER_FACES = ["👧", "👦", "👩", "👨", "👵", "👴"];
const CUSTOMER_IMAGES = [];

const SHAPES = [
  [[0,0]], [[0,0],[0,1]], [[0,0],[0,1],[0,2]], [[0,0],[1,0]],
  [[0,0],[1,0],[2,0]], [[0,0],[0,1],[1,0],[1,1]], [[0,0],[1,0],[1,1]],
];