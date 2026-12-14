// Dữ liệu thực tế Trường THPT Phạm Hồng Thái (tổng hợp từ c3phamhongthai.edu.vn và danh sách CLB chính thức)
window.PHT_DATA = {
  timeline: [
    {
      year: "1976",
      vi: {
        title: "Chính thức mang tên Liệt sĩ Phạm Hồng Thái",
        desc: "Tiền thân là Trường Trung học Trung Hoa tại 67 Phó Đức Chính, Hà Nội; năm 1976 theo quyết định của UBND TP Hà Nội, trường mang tên nhà cách mạng – Liệt sĩ Phạm Hồng Thái."
      },
      en: {
        title: "Named After Martyr Pham Hong Thai",
        desc: "Originally Trung Hoa High School at 67 Pho Duc Chinh, Hanoi; officially renamed Pham Hong Thai High School in 1976 by the Hanoi People's Committee."
      }
    },
    {
      year: "1992",
      vi: {
        title: "Chuyển về Số 1 phố Nguyễn Văn Ngọc",
        desc: "Trường chuyển về cơ sở khang trang tại số 1 phố Nguyễn Văn Ngọc, phường Cống Vị, quận Ba Đình, Hà Nội – gắn bó cùng nhiều thế hệ học sinh Thủ đô."
      },
      en: {
        title: "Relocation to 1 Nguyen Van Ngoc Street",
        desc: "Moved to its campus at No. 1 Nguyen Van Ngoc Street, Cong Vi Ward, Ba Dinh District, Hanoi, shaping generations of students."
      }
    },
    {
      year: "2021",
      vi: {
        title: "Dấu ấn 45 năm xây dựng & phát triển",
        desc: "Khẳng định vị thế trường THPT chất lượng cao của Thành phố với truyền thống 'Tôn sư – Trọng đạo', đồng hành cùng các khóa K43, K44, K45."
      },
      en: {
        title: "45-Year Heritage Milestone",
        desc: "Affirmed its standing as a high-quality public high school in Hanoi built on respect for teachers and academic excellence."
      }
    },
    {
      year: "2026",
      vi: {
        title: "50 Năm Thành lập & Trường học Hạnh phúc",
        desc: "Kỷ niệm 50 năm thành lập (1976–2026) với Concert 'Nửa thế kỷ - Dệt ước mơ', Bằng khen UBND TP Hà Nội và giải thưởng Happy School 2026 toàn quốc."
      },
      en: {
        title: "50th Anniversary & Happy School 2026",
        desc: "Celebrated 50 years (1976–2026) with the 'Half a Century Weaving Dreams' concert, Hanoi People's Committee commendation, and Happy School 2026 honors."
      }
    }
  ],

  achievements: {
    vi: [
      "Bằng khen của Chủ tịch UBND Thành phố Hà Nội vì thành tích xuất sắc trong phong trào thi đua.",
      "Vinh danh tại Lễ trao giải Cuộc thi viết và Bình chọn Trường học Hạnh phúc toàn quốc Happy School 2026 (06/12/2026).",
      "Hai giải Nhì tại Hội thi Giáo viên dạy giỏi cấp Cụm THPT số 2 năm học 2026–2027.",
      "Nhiều học sinh đạt giải Nhất kỳ thi Học sinh giỏi và kết quả cao các kỳ thi chứng chỉ quốc tế."
    ],
    en: [
      "Certificate of Merit from the Chairman of the Hanoi People's Committee for outstanding emulation achievements.",
      "Honored at the National Happy School 2026 Writing & Voting Gala (06/12/2026).",
      "Two Second Prizes at the 2026–2027 Cluster 2 Excellent High School Teacher Competition.",
      "Strong student performance in City Academic Olympiads and international certifications."
    ]
  },

  campusZones: [
    {
      id: "admin",
      tag: "Khu A",
      vi: { title: "Nhà Hiệu bộ & Phòng Truyền thống", desc: "Nơi lưu giữ dấu ấn 50 năm (1976–2026), phòng Ban Giám hiệu, Văn phòng Đoàn TNCSHCM và không gian trưng bày thành tích nhà trường." },
      en: { title: "Administration & Heritage Hall", desc: "Preserves 50 years of school history (1976–2026), Principal's office, Youth Union office, and achievement gallery." }
    },
    {
      id: "classrooms",
      tag: "Khu B & C",
      vi: { title: "Hệ thống 53 Lớp học Sáng & Chiều", desc: "Phục vụ 26 lớp buổi sáng và 27 lớp buổi chiều (bao gồm các lớp tổ hợp/chuyên đề ký hiệu .1, .2) với đầy đủ thiết bị dạy học." },
      en: { title: "53 Morning & Afternoon Classrooms", desc: "Serves 26 morning classes and 27 afternoon classes (including specialized .1/.2 sections)." }
    },
    {
      id: "library",
      tag: "Thư viện & STEM",
      vi: { title: "Thư viện, Tin học & Không gian CLB", desc: "Kết nối Cổng thư viện trực tuyến (thptphamhongthai.thuvien.edu.vn), phòng máy Tin học, nơi sinh hoạt của PHT's Library và Robocon." },
      en: { title: "Library, IT Labs & Club Hub", desc: "Connected with the online school library, computer labs, PHT's Library Club, and Robocon workspace." }
    },
    {
      id: "yard",
      tag: "Sân trường",
      vi: { title: "Sân Thể thao & Sân khấu Sự kiện", desc: "Địa điểm sinh hoạt của CLB Bóng đá (PFC), Cầu lông (PHT Badminton Society), Bóng rổ (PHTBC) và các sự kiện văn nghệ toàn trường." },
      en: { title: "Sports Courts & Event Courtyard", desc: "Home to PFC Football, PHT Badminton Society, PHTBC Basketball, and school-wide cultural events." }
    }
  ],

  clubs: [
    {
      id: "hopht",
      category: "culture",
      constellation: "cygnus",
      icon: "✍️",
      name: { vi: "Humans of Phạm Hồng Thái (HOPHT)", en: "Humans of Pham Hong Thai (HOPHT)" },
      desc: {
        vi: "Dự án lưu giữ những câu chuyện, góc nhìn và khoảnh khắc chân thực của học sinh, thầy cô và cựu học sinh Phạm Hồng Thái.",
        en: "Captures authentic stories, voices, and memorable perspectives from students, teachers, and alumni."
      },
      note: {
        vi: "Chú thích: Đăng ký cộng tác viên và đọc các bài phỏng vấn mới nhất qua Fanpage Facebook chính thức của HOPHT.",
        en: "Note: Apply for contributor roles and read the latest interviews via HOPHT's official Facebook page."
      },
      facebookUrl: "https://web.facebook.com/HumansofPHT?_rdc=1&_rdr#",
      schoolUrl: "https://c3phamhongthai.edu.vn/vi/news/clb-humans-of-pham-hong-thai/"
    },
    {
      id: "pac",
      category: "arts",
      constellation: "lyra",
      icon: "🎭",
      name: { vi: "PHT Art Crew (PAC)", en: "PHT Art Crew (PAC)" },
      desc: {
        vi: "CLB nghệ thuật trình diễn và sáng tạo sân khấu (hoạt động từ 2017), góp mặt trong các chương trình văn nghệ, lễ hội và sự kiện lớn của trường.",
        en: "Performing arts & stage crew active since 2017, lighting up school festivals and major stage productions."
      },
      note: {
        vi: "Chú thích: Theo dõi lịch casting, tuyển thành viên các ban và sự kiện biểu diễn tại Fanpage PHT Art Crew (PAC).",
        en: "Note: Follow audition announcements, department recruitment, and show updates on PAC's Facebook page."
      },
      facebookUrl: "https://web.facebook.com/PACofficial2017?_rdc=1&_rdr#",
      schoolUrl: "https://c3phamhongthai.edu.vn/vi/news/cau-lac-bo/"
    },
    {
      id: "sophia",
      category: "stem",
      constellation: "cygnus",
      icon: "⚖️",
      name: { vi: "Sophia — Pham Hong Thai's Debate Club", en: "Sophia — Pham Hong Thai's Debate Club" },
      desc: {
        vi: "CLB Tranh biện chính thức của THPT Phạm Hồng Thái, rèn luyện tư duy phản biện, lập luận học thuật và kỹ năng nói trước công chúng.",
        en: "Official debate club developing critical thinking, structured argumentation, and public speaking skills."
      },
      note: {
        vi: "Chú thích: Cập nhật đợt tuyển Debater, workshop tranh biện và giải đấu giao lưu trên Fanpage Sophia.",
        en: "Note: Check debater recruitment cycles, workshops, and tournaments on Sophia's Facebook page."
      },
      facebookUrl: "https://web.facebook.com/phtsophia?_rdc=1&_rdr#",
      schoolUrl: "https://c3phamhongthai.edu.vn/vi/news/cau-lac-bo/"
    },
    {
      id: "piz",
      category: "arts",
      constellation: "lyra",
      icon: "🎸",
      name: { vi: "P'iz Crew", en: "P'iz Crew" },
      desc: {
        vi: "Nơi hội tụ đam mê âm nhạc, ban nhạc, vocal và trình diễn nghệ thuật trẻ trung của học sinh Phạm Hồng Thái.",
        en: "Brings together student musicians, vocalists, and energetic live stage performers."
      },
      note: {
        vi: "Chú thích: Thông tin tuyển thành viên mùa mới và các sản phẩm âm nhạc được đăng trực tiếp trên Fanpage P'iz Crew.",
        en: "Note: New member recruitment and music releases are posted on P'iz Crew's official Facebook page."
      },
      facebookUrl: "https://web.facebook.com/pizcrew?_rdc=1&_rdr#",
      schoolUrl: "https://c3phamhongthai.edu.vn/vi/news/CLB-P-iz-crew/"
    },
    {
      id: "pec",
      category: "culture",
      constellation: "cygnus",
      icon: "🌍",
      name: { vi: "PEC — PHT's English Club", en: "PEC — PHT's English Club" },
      desc: {
        vi: "Câu lạc bộ Tiếng Anh ra mắt năm học 2026–2027, phát triển phản xạ giao tiếp, thuyết trình song ngữ và giao lưu văn hóa quốc tế.",
        en: "PHT's English Club (launched 2026–2027), building English fluency, bilingual hosting, and cultural exchange."
      },
      note: {
        vi: "Chú thích: Đăng ký tham gia sinh hoạt và theo dõi lịch hoạt động tiếng Anh qua Fanpage PEC.",
        en: "Note: Register for sessions and follow club events on PEC's official Facebook page."
      },
      facebookUrl: "https://web.facebook.com/people/PEC-Pham-Hong-Thai-English-club/61594861997295/",
      schoolUrl: "https://c3phamhongthai.edu.vn/vi/news/english-club/"
    },
    {
      id: "pfc",
      category: "sports",
      constellation: "aquila",
      icon: "⚽",
      name: { vi: "Phạm Hồng Thái Football Club (PFC)", en: "Pham Hong Thai Football Club (PFC)" },
      desc: {
        vi: "CLB Bóng đá học sinh THPT Phạm Hồng Thái — rèn luyện thể lực, chiến thuật sân cỏ và đại diện trường thi đấu các giải THPT Hà Nội.",
        en: "School football club focused on fitness, tactical play, and representing PHT in Hanoi high school tournaments."
      },
      note: {
        vi: "Chú thích: Lịch tập, tuyển cầu thủ/quản lý đội bóng và kết quả giải đấu cập nhật tại Fanpage PFC.",
        en: "Note: Tryout schedules, match updates, and team announcements are posted on PFC's Facebook page."
      },
      facebookUrl: "https://web.facebook.com/phamhongthaifootballclub?_rdc=1&_rdr#",
      schoolUrl: "https://c3phamhongthai.edu.vn/vi/news/cau-lac-bo/clb-bong-da-pht-pfc-485.html"
    },
    {
      id: "phtbc",
      category: "sports",
      constellation: "aquila",
      icon: "🏀",
      name: { vi: "PHT Basketball Club (PHTBC)", en: "PHT Basketball Club (PHTBC)" },
      desc: {
        vi: "CLB Bóng rổ Phạm Hồng Thái — phát triển kỹ thuật cá nhân, phối hợp đồng đội và tinh thần thể thao sôi nổi trên sân bóng rổ trường.",
        en: "School basketball club building fundamentals, teamwork, and competitive spirit on the campus court."
      },
      note: {
        vi: "Chú thích: Đăng ký thử sức và theo dõi lịch giao hữu của PHTBC qua Fanpage Facebook chính thức.",
        en: "Note: Join tryouts and follow friendly match schedules on PHTBC's official Facebook page."
      },
      facebookUrl: "https://web.facebook.com/PHTbasketballclub?_rdc=1&_rdr#",
      schoolUrl: "https://c3phamhongthai.edu.vn/vi/news/clb-bong-ro/"
    },
    {
      id: "badminton",
      category: "sports",
      constellation: "aquila",
      icon: "🏸",
      name: { vi: "PHT Badminton Society", en: "PHT Badminton Society" },
      desc: {
        vi: "CLB Cầu lông dành cho học sinh yêu thích rèn luyện phản xạ, kỹ thuật đơn/đôi và giao lưu các giải cầu lông học đường.",
        en: "Badminton society welcoming players for singles/doubles training and inter-school tournaments."
      },
      note: {
        vi: "Chú thích: Xem thông báo tuyển thành viên và lịch thuê/sinh hoạt sân cầu lông tại Fanpage PHT Badminton Society.",
        en: "Note: View membership sign-ups and court schedules on PHT Badminton Society's Facebook page."
      },
      facebookUrl: "https://web.facebook.com/PHTBadmintonClub?_rdc=1&_rdr#",
      schoolUrl: "https://c3phamhongthai.edu.vn/vi/news/clb-cau-long/pht-badminton-society-484.html"
    },
    {
      id: "nap",
      category: "arts",
      constellation: "lyra",
      icon: "🎨",
      name: { vi: "NAP — Nerdy Artists of Pham Hong Thai", en: "NAP — Nerdy Artists of Pham Hong Thai" },
      desc: {
        vi: "CLB Mỹ thuật sáng tạo của trường, nơi các bạn trẻ vẽ tranh, thiết kế ấn phẩm truyền thông và trang trí cho các dự án trường học.",
        en: "Creative visual arts club dedicated to illustration, graphic design, and campus event visuals."
      },
      note: {
        vi: "Chú thích: Nộp portfolio và đăng ký vào các ban mỹ thuật/truyền thông qua Fanpage NAP.",
        en: "Note: Submit art portfolios and apply to club departments via NAP's Facebook page."
      },
      facebookUrl: "https://web.facebook.com/nappht/?_rdc=1&_rdr#",
      schoolUrl: "https://c3phamhongthai.edu.vn/vi/news/cau-lac-bo/clb-nap-459.html"
    },
    {
      id: "kstart",
      category: "arts",
      constellation: "lyra",
      icon: "💃",
      name: { vi: "K'start — CLB Choreography và K-pop", en: "K'start — Choreography & K-pop Club" },
      desc: {
        vi: "CLB nhảy hiện đại (Choreography & K-pop cover) khuấy động sân khấu các ngày hội lớn của trường như Concert 50 năm & lễ hội học sinh.",
        en: "Choreography & K-pop dance crew bringing high-energy performances to school concerts and festivals."
      },
      note: {
        vi: "Chú thích: Cập nhật lịch audition và các video dance cover mới nhất trên Fanpage K'start.",
        en: "Note: Follow audition dates and latest dance showcases on K'start's Facebook page."
      },
      facebookUrl: "https://web.facebook.com/people/KStart/61551819856688/",
      schoolUrl: "https://c3phamhongthai.edu.vn/vi/news/clb-k-start/let-s-chat-with-k-start-nhung-ngoi-sao-nho-cua-k-start-429.html"
    },
    {
      id: "sofpht",
      category: "culture",
      constellation: "cygnus",
      icon: "🎙️",
      name: { vi: "CLB Truyền thông PHT's Stories", en: "PHT's Stories Media Club" },
      desc: {
        vi: "Đội ngũ truyền thông đa phương tiện ghi lại tin tức, sự kiện, ảnh và video về đời sống học đường tại THPT Phạm Hồng Thái.",
        en: "Multimedia storytelling team covering school news, events, photography, and campus video features."
      },
      note: {
        vi: "Chú thích: Đăng ký ứng tuyển các ban Nội dung, Media, Design và Đối ngoại qua Fanpage PHT's Stories.",
        en: "Note: Apply for Content, Media, Design, or PR teams via PHT's Stories Facebook page."
      },
      facebookUrl: "https://web.facebook.com/SofPHT?_rdc=1&_rdr#",
      schoolUrl: "https://c3phamhongthai.edu.vn/vi/news/clb-truyen-thong-pht-stories/thong-bao-tuyen-thanh-vien-428.html"
    },
    {
      id: "library",
      category: "stem",
      constellation: "cassiopeia",
      icon: "📚",
      name: { vi: "CLB Thư viện — PHT's Library", en: "PHT's Library Club" },
      desc: {
        vi: "Lan tỏa văn hóa đọc, giới thiệu đầu sách hay, tổ chức ngày hội sách và kết nối không gian tri thức tại thư viện nhà trường.",
        en: "Promotes reading culture, curates book reviews, and hosts reading festivals at the school library."
      },
      note: {
        vi: "Chú thích: Đăng ký thành viên và theo dõi các chuyên mục review sách tại Fanpage PHT's Library.",
        en: "Note: Join the club and explore book recommendations on PHT's Library Facebook page."
      },
      facebookUrl: "https://web.facebook.com/thuvienpht?_rdc=1&_rdr#",
      schoolUrl: "https://c3phamhongthai.edu.vn/vi/news/clb-pht-s-library/clb-pht-s-library-468.html"
    },
    {
      id: "pop",
      category: "culture",
      constellation: "cassiopeia",
      icon: "⚡",
      name: { vi: "POP — Pulses of Phạm Hồng Thái", en: "POP — Pulses of Pham Hong Thai" },
      desc: {
        vi: "Nhịp đập trẻ trung của học sinh Phạm Hồng Thái — kết nối các hoạt động cộng đồng, sự kiện trải nghiệm và lan tỏa năng lượng tích cực.",
        en: "Captures the vibrant pulse of PHT student life through community projects and creative campus campaigns."
      },
      note: {
        vi: "Chú thích: Theo dõi các chiến dịch mới và đơn đăng ký thành viên trên Fanpage POP — Pulses of Phạm Hồng Thái.",
        en: "Note: Follow upcoming campaigns and recruitment forms on POP's official Facebook page."
      },
      facebookUrl: "https://web.facebook.com/PulsesOfPham/?_rdc=1&_rdr#",
      schoolUrl: "https://c3phamhongthai.edu.vn/vi/news/cau-lac-bo/"
    },
    {
      id: "robocon",
      category: "stem",
      constellation: "orion",
      icon: "🤖",
      name: { vi: "CLB Robocon PHT", en: "PHT Robocon Club" },
      desc: {
        vi: "Sân chơi sáng tạo kỹ thuật, lập trình, điều khiển robot và nghiên cứu Khoa học kỹ thuật (theo chuyên mục CLB trên cổng thông tin trường).",
        en: "STEM playground for robotics engineering, coding, and science-tech competitions listed on the school portal."
      },
      note: {
        vi: "Chú thích: CLB thuộc khối Văn hóa - Xã hội / STEM trên cổng thông tin trường; liên hệ giáo viên Tin học hoặc Đoàn trường để đăng ký.",
        en: "Note: Listed on the official school portal; contact the IT department or Youth Union to register."
      },
      facebookUrl: "",
      schoolUrl: "https://c3phamhongthai.edu.vn/vi/news/linh-vuc-van-hoa-xa-hoi/"
    },
    {
      id: "volunteer",
      category: "culture",
      constellation: "cassiopeia",
      icon: "🤝",
      name: { vi: "CLB Tình nguyện PHT", en: "PHT Volunteer Club" },
      desc: {
        vi: "Tổ chức các hoạt động thiện nguyện 'Trái tim yêu thương', tiếp sức mùa thi và phong trào tình nguyện vì cộng đồng.",
        en: "Coordinates charity drives, exam-season support, and community service campaigns."
      },
      note: {
        vi: "Chú thích: Xem tin bài hoạt động và đợt tuyển tình nguyện viên tại chuyên mục CLB Tình nguyện trên website trường.",
        en: "Note: View volunteer drives and recruitment notices in the school portal's Volunteer Club section."
      },
      facebookUrl: "",
      schoolUrl: "https://c3phamhongthai.edu.vn/vi/news/clb-tinh-nguyen/clb-tinh-nguyen-473.html"
    },
    {
      id: "photo",
      category: "arts",
      constellation: "lyra",
      icon: "📷",
      name: { vi: "CLB Nhiếp ảnh PHT", en: "PHT Photography Club" },
      desc: {
        vi: "Ghi lại những khoảnh khắc đẹp của thầy cô, bạn bè và các sự kiện truyền thống trong khuôn viên Phạm Hồng Thái.",
        en: "Documents memorable moments across school life and teaches photography composition."
      },
      note: {
        vi: "Chú thích: Xem bộ ảnh hoạt động và thông báo tuyển thành viên tại chuyên mục CLB Nhiếp ảnh trên website trường.",
        en: "Note: Browse photo galleries and updates in the Photography Club section on the school site."
      },
      facebookUrl: "",
      schoolUrl: "https://c3phamhongthai.edu.vn/vi/news/clb-nhiep-anh/"
    }
  ],

  constellations: [
    {
      id: "polaris",
      name: { vi: "Polaris • Bắc Đẩu (Truyền thống 50 năm)", en: "Polaris • North Star (50-Year Heritage)" },
      pillar: { vi: "Ngọn hải đăng 1976 – 2026", en: "Guiding Beacon 1976 – 2026" },
      lore: {
        vi: "Chòm sao dẫn đường tượng trưng cho truyền thống 'Tôn sư – Trọng đạo', nửa thế kỷ Dạy Tốt – Học Tốt và danh hiệu Trường học Hạnh phúc 2026 của THPT Phạm Hồng Thái.",
        en: "The guiding star symbolizing 50 years of tradition, dedicated teachers, and Pham Hong Thai's Happy School 2026 distinction."
      },
      linkedClubIds: ["hopht", "library"],
      stars: [
        { x: 314, y: 45, r: 7, label: "Polaris (α UMi)" },
        { x: 269, y: 95, r: 4.5, label: "Yildun (δ UMi)" },
        { x: 229, y: 135, r: 4.5, label: "ε UMi" },
        { x: 184, y: 110, r: 5, label: "ζ UMi" }
      ],
      lines: [[0, 1], [1, 2], [2, 3]]
    },
    {
      id: "orion",
      name: { vi: "Orion • Lạp Hộ (STEM & Tư duy Phản biện)", en: "Orion • STEM & Critical Thinking" },
      pillar: { vi: "Logic, Khoa học & Tranh biện", en: "Logic, Robotics & Debate" },
      lore: {
        vi: "Chòm sao của trí tuệ và khám phá – đại diện cho khối Tự nhiên, CLB Robocon PHT và CLB Tranh biện Sophia.",
        en: "Symbol of curiosity and structured reasoning—representing Natural Sciences, Robocon, and Sophia Debate Club."
      },
      linkedClubIds: ["robocon", "sophia"],
      stars: [
        { x: 56, y: 97, r: 5.5, label: "Betelgeuse (α Ori)" },
        { x: 126, y: 107, r: 5, label: "Bellatrix (γ Ori)" },
        { x: 81, y: 167, r: 4.5, label: "Alnitak (ζ Ori)" },
        { x: 98, y: 162, r: 4.5, label: "Alnilam (ε Ori)" },
        { x: 116, y: 157, r: 4.5, label: "Mintaka (δ Ori)" },
        { x: 66, y: 230, r: 5, label: "Saiph (κ Ori)" },
        { x: 138, y: 224, r: 5.5, label: "Rigel (β Ori)" }
      ],
      lines: [[0, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [5, 6]]
    },
    {
      id: "cygnus",
      name: { vi: "Cygnus • Thiên Nga (Truyền thông & Ngôn ngữ)", en: "Cygnus • Media, Debate & English" },
      pillar: { vi: "Tiếng nói & Kết nối Toàn cầu", en: "Voice, Storytelling & Debate" },
      lore: {
        vi: "Sải cánh vượt bầu trời tri thức – gắn kết PEC English Club, Sophia Debate, PHT's Stories và Humans of Phạm Hồng Thái (HOPHT).",
        en: "Uniting PEC English Club, Sophia Debate Club, PHT's Stories, and Humans of Pham Hong Thai."
      },
      linkedClubIds: ["pec", "sofpht", "hopht", "sophia"],
      stars: [
        { x: 492, y: 53, r: 6, label: "Deneb (α Cyg)" },
        { x: 477, y: 113, r: 5, label: "Sadr (γ Cyg)" },
        { x: 422, y: 100, r: 4.5, label: "Gienah (ε Cyg)" },
        { x: 537, y: 133, r: 4.5, label: "Fawaris (δ Cyg)" },
        { x: 457, y: 183, r: 5, label: "Albireo (β Cyg)" }
      ],
      lines: [[0, 1], [1, 4], [2, 1], [1, 3]]
    },
    {
      id: "lyra",
      name: { vi: "Lyra • Thiên Cầm (Nghệ thuật & Sân khấu)", en: "Lyra • Arts & Stage Performance" },
      pillar: { vi: "Âm nhạc, Vũ đạo, Mỹ thuật & Sân khấu", en: "Dance, Music, Art & Stage" },
      lore: {
        vi: "Cây đàn hạc giữa dải Ngân Hà – thắp sáng tài năng của PAC, K'start, NAP, P'iz Crew và CLB Nhiếp ảnh trên sân khấu Phạm Hồng Thái.",
        en: "The celestial harp illuminating PAC, K'start, NAP, P'iz Crew, and Photography Club."
      },
      linkedClubIds: ["pac", "kstart", "nap", "piz", "photo"],
      stars: [
        { x: 528, y: 259, r: 6.5, label: "Vega (α Lyr)" },
        { x: 493, y: 294, r: 4.5, label: "Sheliak (β Lyr)" },
        { x: 543, y: 306, r: 4.5, label: "Sulafat (γ Lyr)" },
        { x: 506, y: 349, r: 4.5, label: "δ² Lyr" },
        { x: 556, y: 356, r: 4.5, label: "Aladfar (η Lyr)" }
      ],
      lines: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4]]
    },
    {
      id: "aquila",
      name: { vi: "Aquila • Thiên Ưng (Thể thao & Bản lĩnh)", en: "Aquila • Sports & Grit" },
      pillar: { vi: "Sức mạnh Đồng đội & Ý chí", en: "Teamwork & Athletic Spirit" },
      lore: {
        vi: "Đôi cánh đại bàng mạnh mẽ trên sân cỏ và sân đấu – biểu tượng cho PFC Bóng đá, PHT Badminton Society và PHTBC Bóng rổ.",
        en: "Soaring strength on the field and court—home to PFC Football, PHT Badminton Society, and PHTBC Basketball."
      },
      linkedClubIds: ["pfc", "badminton", "phtbc"],
      stars: [
        { x: 307, y: 259, r: 6, label: "Altair (α Aql)" },
        { x: 277, y: 239, r: 4.5, label: "Tarazed (γ Aql)" },
        { x: 337, y: 282, r: 4.5, label: "Alshain (β Aql)" },
        { x: 257, y: 299, r: 4.5, label: "Tseen Foo (θ Aql)" },
        { x: 367, y: 246, r: 4.5, label: "Okab (ζ Aql)" }
      ],
      lines: [[1, 0], [0, 2], [0, 3], [0, 4]]
    },
    {
      id: "cassiopeia",
      name: { vi: "Cassiopeia • Thiên Hậu (Cộng đồng & Sẻ chia)", en: "Cassiopeia • Community & Pulses" },
      pillar: { vi: "Trái tim Yêu thương & Tri thức", en: "Volunteering, Library & POP" },
      lore: {
        vi: "Năm ngôi sao hình chữ W rực sáng quanh năm – kết nối POP (Pulses of Phạm Hồng Thái), CLB Tình nguyện và CLB Thư viện.",
        en: "Five timeless stars forming a bright W—uniting POP, Volunteer Club, and PHT's Library Club."
      },
      linkedClubIds: ["pop", "volunteer", "library"],
      stars: [
        { x: 47, y: 325, r: 5, label: "Caph (β Cas)" },
        { x: 84, y: 362, r: 5.5, label: "Schedar (α Cas)" },
        { x: 124, y: 328, r: 5, label: "Navi (γ Cas)" },
        { x: 164, y: 368, r: 4.5, label: "Ruchbah (δ Cas)" },
        { x: 197, y: 322, r: 4.5, label: "Segin (ε Cas)" }
      ],
      lines: [[0, 1], [1, 2], [2, 3], [3, 4]]
    }
  ],

  quiz: [
    {
      q: {
        vi: "Giờ ra chơi hoặc sau buổi học, bạn thường thích làm gì nhất?",
        en: "During breaks or after school, what do you enjoy most?"
      },
      options: [
        { vi: "Tranh biện, giải bài toán khó hoặc lắp ráp robot STEM", en: "Debating, solving tough puzzles, or building robots", target: "orion" },
        { vi: "Đá bóng, đánh cầu lông hoặc chơi bóng rổ cùng bạn", en: "Playing football, badminton, or basketball with friends", target: "aquila" },
        { vi: "Tập nhảy K'start, đàn hát P'iz, diễn PAC hoặc vẽ cùng NAP", en: "Dancing, playing music, performing on stage, or sketching", target: "lyra" },
        { vi: "Luyện tiếng Anh PEC, viết bài HOPHT hoặc làm media PHT's Stories", en: "Practicing English, writing interviews, or producing media", target: "cygnus" }
      ]
    },
    {
      q: {
        vi: "Trong một dự án nhóm của lớp, bạn hay nhận vai trò nào?",
        en: "In a class group project, which role do you naturally take?"
      },
      options: [
        { vi: "Phân tích lập luận, thiết kế kỹ thuật và giải pháp", en: "Critical analysis, technical design, and problem solving", target: "orion" },
        { vi: "Thuyết trình, viết kịch bản và kết nối mọi người", en: "Presenting, writing scripts, and coordinating communication", target: "cygnus" },
        { vi: "Thiết kế ấn phẩm, dựng video hoặc biểu diễn minh họa", en: "Designing visuals, editing videos, or performing", target: "lyra" },
        { vi: "Chăm lo cộng đồng, hậu cần và lan tỏa năng lượng tích cực", en: "Supporting teammates, community drives, and keeping morale high", target: "cassiopeia" }
      ]
    },
    {
      q: {
        vi: "Điều gì khiến bạn tự hào nhất về Trường THPT Phạm Hồng Thái?",
        en: "What makes you proudest about Pham Hong Thai High School?"
      },
      options: [
        { vi: "Truyền thống 50 năm (1976–2026) và danh hiệu Happy School", en: "50 years of heritage (1976–2026) and Happy School recognition", target: "polaris" },
        { vi: "Tinh thần thể thao sôi nổi tại sân trường Ba Đình", en: "Vibrant sports culture across campus courts", target: "aquila" },
        { vi: "Các chương trình Concert, lễ hội nghệ thuật đầy màu sắc", en: "Colorful school concerts and creative arts festivals", target: "lyra" },
        { vi: "Hoạt động cộng đồng, văn hóa đọc và những nhịp đập POP", en: "Community spirit, library culture, and POP campaigns", target: "cassiopeia" }
      ]
    },
    {
      q: {
        vi: "Mục tiêu lớn nhất của bạn trong Học kỳ 1 năm học 2026–2027 là gì?",
        en: "What is your biggest goal for Term 1 of 2026–2027?"
      },
      options: [
        { vi: "Bứt phá tư duy logic, tranh biện hoặc dự án KHKT", en: "Excel in logic, debate, or STEM competitions", target: "orion" },
        { vi: "Tự tin giao tiếp ngoại ngữ và mở rộng vòng kết nối", en: "Gain confidence in English and expand mutual network", target: "cygnus" },
        { vi: "Rèn luyện thể lực bền bỉ và thi đấu hết mình", en: "Build athletic stamina and compete with team spirit", target: "aquila" },
        { vi: "Trở thành phiên bản tích cực, đóng góp dấu ấn cho tập thể", en: "Become a positive role model contributing to school spirit", target: "polaris" }
      ]
    }
  ],

  news: [
    {
      date: "09/12/2026",
      tag: { vi: "Tin tức Nhà trường", en: "School News" },
      title: {
        vi: "Tuyên truyền phổ biến pháp luật, phòng chống ma túy học đường qua phiên tòa giả định",
        en: "Legal Education & Drug Prevention via Mock Trial for PHT Students"
      },
      summary: {
        vi: "Chương trình tổ chức chiều 09/12/2026 giúp học sinh rèn bản lĩnh tuổi xanh, nhận diện nguy cơ và nắm rõ trách nhiệm pháp lý.",
        en: "Held on Dec 9, 2026, empowering students with legal awareness and practical refusal skills."
      },
      url: "https://c3phamhongthai.edu.vn/vi/"
    },
    {
      date: "06/12/2026",
      tag: { vi: "Giấy khen • Happy School", en: "Honors • Happy School" },
      title: {
        vi: "Trường THPT Phạm Hồng Thái rực rỡ tại Lễ trao giải Trường học Hạnh phúc toàn quốc 2026",
        en: "Pham Hong Thai Honored at National Happy School 2026 Gala"
      },
      summary: {
        vi: "Sáng 06/12/2026, nhà trường được vinh danh tại Gala cuộc thi viết và bình chọn Trường học Hạnh phúc mùa 2 toàn quốc.",
        en: "Celebrated at the national Season 2 Happy School writing and voting awards ceremony."
      },
      url: "https://c3phamhongthai.edu.vn/vi/news/giay-khen/"
    },
    {
      date: "11/2026",
      tag: { vi: "Giáo viên dạy giỏi", en: "Teaching Excellence" },
      title: {
        vi: "Hai giải Nhì tại Hội thi Giáo viên dạy giỏi cấp Cụm THPT số 2 năm học 2026–2027",
        en: "Two Second Prizes at Cluster 2 Excellent Teacher Contest 2026–2027"
      },
      summary: {
        vi: "Khẳng định chất lượng chuyên môn vững vàng của đội ngũ giáo viên Phạm Hồng Thái trong năm học kỷ niệm 50 năm thành lập.",
        en: "Showcasing strong pedagogical excellence in the school's 50th anniversary academic year."
      },
      url: "https://c3phamhongthai.edu.vn/vi/news/giao-vien-day-gioi/"
    },
    {
      date: "20/11/2026",
      tag: { vi: "Hoạt động Tập thể", en: "School Events" },
      title: {
        vi: "Tưng bừng kỷ niệm 44 năm Ngày Nhà giáo Việt Nam & 50 năm Dấu son Phạm Hồng Thái",
        en: "44th Vietnamese Teachers' Day & 50 Years of Pham Hong Thai Heritage"
      },
      summary: {
        vi: "Chuỗi hoạt động tri ân, cuộc thi báo tường và chương trình Concert 'Nửa thế kỷ - Dệt ước mơ' đầy cảm xúc.",
        en: "Featuring gratitude ceremonies, wall-newspaper contests, and the 50th-anniversary Concert."
      },
      url: "https://c3phamhongthai.edu.vn/vi/news/hoat-dong/"
    },
    {
      date: "10/2026",
      tag: { vi: "Câu lạc bộ • Lịch công tác", en: "Clubs • Schedule" },
      title: {
        vi: "Ra mắt Câu lạc bộ Tiếng Anh (PEC) & Thông báo xếp lớp khối 10 năm học 2026–2027",
        en: "Launch of English Club (PEC) & Grade 10 Class Placement 2026–2027"
      },
      summary: {
        vi: "Mở rộng hệ sinh thái câu lạc bộ học thuật - ngoại ngữ song hành cùng lịch công tác các tuần đầu năm học.",
        en: "Expanding student academic clubs alongside weekly operational schedules."
      },
      url: "https://c3phamhongthai.edu.vn/vi/news/tuyen-sinh/"
    }
  ],

  documents: [
    { code: "4161/QĐ-SGDĐT", label: { vi: "Quyết định giao cấp trưởng đơn vị giải quyết nghỉ việc riêng ở nước ngoài đối với VC, NLĐ", en: "Hanoi DOET Decision on personal overseas leave delegation" }, url: "https://c3phamhongthai.edu.vn/vi/bieu-mau-van-ban/Van-ban/" },
    { code: "4160/QĐ-SGDĐT", label: { vi: "Quyết định giao cấp trưởng thực hiện chế độ nâng bậc lương thường xuyên, vượt khung", en: "Hanoi DOET Decision on regular & merit salary step delegation" }, url: "https://c3phamhongthai.edu.vn/vi/bieu-mau-van-ban/Van-ban/" },
    { code: "99/2026/TT-BGDĐT", label: { vi: "Thông tư quy định về chế độ làm việc đối với giáo viên phổ thông, dự bị đại học", en: "MOET Circular on working regimes for general education teachers" }, url: "https://c3phamhongthai.edu.vn/vi/bieu-mau-van-ban/Van-ban/" },
    { code: "100/2026/TT-BGDĐT", label: { vi: "Văn bản hướng dẫn chuyên môn & quản lý giáo dục năm 2026", en: "MOET 2026 educational management guidance circular" }, url: "https://c3phamhongthai.edu.vn/vi/bieu-mau-van-ban/Van-ban/" },
    { code: "TB-T7-2026", label: { vi: "Thông báo kế hoạch hoạt động và xếp lớp năm học 2026–2027", en: "2026–2027 Academic Year Activity & Class Placement Notice" }, url: "https://c3phamhongthai.edu.vn/vi/bieu-mau-van-ban/Van-ban/" }
  ],

  seedWishes: [
    {
      id: "seed-1",
      author: "Minh Anh",
      role: "12A1",
      constellation: "polaris",
      message: "Chúc mừng 50 năm Trường THPT Phạm Hồng Thái (1976–2026)! Tự hào là một ngôi sao nhỏ dưới mái trường số 1 Nguyễn Văn Ngọc.",
      createdAt: "2026-12-06",
      x: 52,
      y: 26
    },
    {
      id: "seed-2",
      author: "Gia Bảo",
      role: "12A3 • Sophia & Robocon",
      constellation: "orion",
      message: "Trẫm là Lý đế, tất cả quỳ xuống!!!",
      createdAt: "2026-12-08",
      x: 22,
      y: 44
    },
    {
      id: "seed-3",
      author: "Thảo Vy",
      role: "10D2 • PEC & PHT's Stories",
      constellation: "cygnus",
      message: "Cảm ơn các anh chị PEC và PHT's Stories đã giúp mình tự tin hòa nhập ngay từ tuần đầu lớp 10.",
      createdAt: "2026-12-10",
      x: 78,
      y: 38
    },
    {
      id: "seed-4",
      author: "Khánh Linh",
      role: "11D4 • PAC & NAP",
      constellation: "lyra",
      message: "Chúc Concert kỷ niệm và các sân khấu của PAC, K'start, P'iz Crew luôn cháy hết mình!",
      createdAt: "2026-12-11",
      x: 68,
      y: 72
    }
  ]
};
