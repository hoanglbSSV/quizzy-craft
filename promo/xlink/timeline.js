/* Nguồn sự thật về thời gian của video XLINK (290 s).
   - SCENES / BEATS: khung cố định theo brief.
   - CLIPS: từng câu lời đọc (VO) = một file thoại. `text` là NGUYÊN VĂN kịch bản (hiện thành phụ đề).
   - Độ dài mỗi clip lấy từ XL_DUR (vo-durations.js: ước lượng, hoặc đo thật bằng promo/xlink/tools/vo-durations.mjs khi đã có file thoại).
   - Mốc bắt đầu mỗi clip được tính ở đây; mọi cảnh bám theo clip (XL_TL.at / XL_TL.when) nên khi có VO thật chỉ cần chạy lại script đo.
   File chạy được cả trong trình duyệt (window.XL_TL) lẫn Node (nạp bằng vm, xem tools/xlink-srt.mjs). */
(function (g) {
  const TOTAL = 290;
  const SCENES = {
    s1: [0, 35], s2: [35, 65], s3: [65, 195], s4: [195, 235], s5: [235, 265], s6: [265, 290],
  };
  const BEATS = {
    s3a: [65, 86], s3b: [86, 95], s3c: [95, 107], s3d: [107, 127], s3e: [127, 152], s3f: [152, 172], s3g: [172, 195],
    s4a: [195, 203], s4b: [203, 208], s4c: [208, 214], s4d: [214, 228], s4e: [228, 235],
    s5a: [235, 243], s5b: [243, 255], s5c: [255, 265],
    s6a: [265, 271], s6b: [271, 280], s6c: [280, 282], s6d: [282, 287], s6e: [287, 290],
  };
  // beat: tên nhịp (hoặc cảnh) chứa clip; at: mốc tối thiểu tuyệt đối (giây); lead/gap: lề trước clip đầu / giữa các clip
  const CLIPS = [
    { id: 'v01', beat: 's1', at: 1.5, text: 'Trong một doanh nghiệp, con người luôn là nguồn lực quan trọng nhất.' },
    { id: 'v02', beat: 's1', at: 6.2, text: 'Nhưng khi doanh nghiệp phát triển, quy mô nhân sự ngày càng mở rộng, bài toán quản trị cũng trở nên phức tạp hơn.' },
    { id: 'v03', beat: 's1', at: 14.0, text: 'Dữ liệu phân tán.' },
    { id: 'v04', beat: 's1', at: 16.4, text: 'Quy trình thiếu kết nối.' },
    { id: 'v05', beat: 's1', at: 18.8, text: 'Nghiệp vụ nhân sự vận hành thủ công.' },
    { id: 'v06', beat: 's1', at: 21.8, text: 'Nhà quản lý mất nhiều thời gian tổng hợp thông tin, nhưng vẫn khó có được bức tranh toàn diện về nguồn lực và hiệu suất tổ chức.' },
    { id: 'v07', beat: 's1', at: 30.4, text: 'Đã đến lúc doanh nghiệp cần một cách tiếp cận mới.' },

    { id: 'v08', beat: 's2', at: 37.0, text: 'Giới thiệu XLINK – 1-Stop HRTech Solution.' },
    { id: 'v09', beat: 's2', gap: 0.7, text: 'Giải pháp phần mềm quản trị nhân sự tích hợp, kết nối toàn bộ vòng đời nhân sự trên một hệ thống thống nhất.' },
    { id: 'v10', beat: 's2', gap: 0.7, text: 'Từ quản trị hồ sơ, chấm công, tiền lương, tuyển dụng đến quản trị hiệu suất, KPI, đánh giá và đào tạo.' },
    { id: 'v11', beat: 's2', gap: 0.7, text: 'XLINK giúp doanh nghiệp chuẩn hóa quy trình, kết nối dữ liệu và nâng cao hiệu quả quản trị nguồn lực.' },

    { id: 'v12', beat: 's3a', text: 'Bắt đầu với nền tảng quản trị nhân sự tập trung.' },
    { id: 'v13', beat: 's3a', text: 'Từ cơ cấu tổ chức, hồ sơ nhân viên, hợp đồng lao động, quyết định nhân sự đến bảo hiểm, định biên và lịch sử công tác.' },
    { id: 'v14', beat: 's3a', text: 'Mọi thay đổi được quản lý theo quy trình và lưu vết trên hệ thống.' },
    { id: 'v15', beat: 's3b', lead: 0.5, text: 'Chấm công linh hoạt với định vị GPS, quản lý ca làm việc, lịch làm, nghỉ phép và quy trình duyệt đơn.' },
    { id: 'v16', beat: 's3c', lead: 0.6, text: 'Dữ liệu công được kết nối với hợp đồng, phụ cấp, bảo hiểm và thuế để hỗ trợ tính lương, duyệt lương và công bố phiếu lương minh bạch.' },
    { id: 'v17', beat: 's3d', text: 'Từ đề xuất nhu cầu tuyển dụng, đăng tin, tiếp nhận hồ sơ ứng viên, quản lý các vòng phỏng vấn đến gửi thư mời nhận việc.' },
    { id: 'v18', beat: 's3d', text: 'Ứng viên trúng tuyển có thể chuyển thành hồ sơ nhân viên trên cùng hệ thống, hạn chế nhập liệu lặp lại.' },
    { id: 'v19', beat: 's3e', text: 'XLINK kết nối mục tiêu từ cấp công ty, phòng ban đến từng nhân viên.' },
    { id: 'v20', beat: 's3e', text: 'Thiết lập và phân bổ KPI, theo dõi kết quả, báo cáo công việc, đánh giá hiệu suất và xếp loại nhân viên.' },
    { id: 'v21', beat: 's3e', text: 'Giúp nhà quản lý theo dõi tiến độ thực hiện mục tiêu và nhìn rõ kết quả đóng góp của từng cá nhân.' },
    { id: 'v22', beat: 's3f', text: 'Không dừng lại ở đánh giá hiệu suất, XLINK hỗ trợ tổ chức đào tạo, xây dựng khóa học, giao lộ trình học tập, theo dõi kết quả và mức độ hoàn thành.' },
    { id: 'v23', beat: 's3f', text: 'Từng bước kết nối hoạt động học tập với yêu cầu năng lực và hiệu quả công việc.' },
    { id: 'v24', beat: 's3g', text: 'Với hệ thống báo cáo trực quan, nhà quản lý có thể khai thác dữ liệu theo phạm vi được phân quyền.' },
    { id: 'v25', beat: 's3g', text: 'Đặc biệt, tính năng Hỏi AI cho phép đặt câu hỏi bằng ngôn ngữ tự nhiên và nhận kết quả dưới dạng bảng, biểu đồ.' },
    { id: 'v26', beat: 's3g', text: 'AI còn hỗ trợ soạn nội dung khóa học từ tài liệu nội bộ.' },

    { id: 'v27', beat: 's4a', text: 'Không chỉ dành cho bộ phận nhân sự, XLINK kết nối mọi vai trò trong doanh nghiệp.' },
    { id: 'v28', beat: 's4b', lead: 0.4, text: 'HR quản lý và kiểm soát nghiệp vụ tập trung.' },
    { id: 'v29', beat: 's4c', lead: 0.4, text: 'Nhà quản lý theo dõi công việc, phê duyệt và đánh giá hiệu suất.' },
    { id: 'v30', beat: 's4d', lead: 0.4, text: 'Nhân viên chủ động chấm công, đăng ký nghỉ phép, theo dõi lịch làm, xác nhận bảng công, xem phiếu lương và cập nhật thông tin cá nhân ngay trên điện thoại.' },
    { id: 'v31', beat: 's4e', lead: 0.3, gap: 0.5, text: 'Một hệ thống.' },
    { id: 'v32', beat: 's4e', gap: 0.5, text: 'Nhiều vai trò.' },
    { id: 'v33', beat: 's4e', gap: 0.5, text: 'Một dòng chảy dữ liệu xuyên suốt.' },

    { id: 'v34', beat: 's5a', lead: 0.7, text: 'Với XLINK, doanh nghiệp từng bước chuyển đổi từ quản lý nghiệp vụ rời rạc sang quản trị nhân sự có hệ thống.' },
    { id: 'v35', beat: 's5b', lead: 0.4, text: 'Chuẩn hóa quy trình. Kết nối dữ liệu. Minh bạch trách nhiệm. Nâng cao năng lực quản lý và tạo nền tảng cho việc ra quyết định dựa trên dữ liệu.' },
    { id: 'v36', beat: 's5c', lead: 0.4, text: 'Bởi vì quản trị nhân sự hiệu quả không chỉ là quản lý những gì doanh nghiệp đang có, mà còn là phát triển những gì doanh nghiệp có thể trở thành.' },

    { id: 'v37', beat: 's6a', lead: 0.7, text: 'XLINK – không chỉ là một phần mềm quản trị nhân sự.' },
    { id: 'v38', beat: 's6b', lead: 0.3, text: 'XLINK là giải pháp kết nối công nghệ, quy trình và con người, đồng hành cùng doanh nghiệp trên hành trình chuyển đổi và phát triển nguồn lực.' },
    { id: 'v39', beat: 's6c', lead: 0.6, text: 'XLINK.' },
    { id: 'v40', beat: 's6d', lead: 0.3, text: 'Kết nối công nghệ – Tối ưu nhân tài – Nâng tầm năng suất.' },
    { id: 'v41', beat: 's6e', lead: 0.3, text: 'The future of HR starts here.' },
  ];

  /* ---- ước lượng độ dài khi chưa có file thoại: ~3,7 âm tiết/giây + nghỉ ở dấu câu ---- */
  const words = (t) => (t.replace(/[–.,]/g, ' ').match(/[^\s]+/g) || []).length + (t.match(/XLINK/g) || []).length;
  const estimate = (t) => words(t) / 3.7 + 0.25 + (t.match(/[,.]/g) || []).length * 0.08;
  const DUR = g.XL_DUR || {};
  const dur = (c) => DUR[c.id] != null ? DUR[c.id] : +estimate(c.text).toFixed(2);

  /* ---- xếp lịch: trong mỗi nhịp, clip nối tiếp nhau ---- */
  const byId = {};
  let prevEnd = -1, prevBeat = null;
  for (const c of CLIPS) {
    const b = BEATS[c.beat] || SCENES[c.beat];
    c.dur = dur(c);
    let at;
    if (c.beat !== prevBeat) at = c.at != null ? c.at : b[0] + (c.lead != null ? c.lead : 0.8);
    else at = c.at != null ? Math.max(c.at, prevEnd + 0.35) : prevEnd + (c.gap != null ? c.gap : 0.6);
    c.at = +at.toFixed(2); c.end = +(c.at + c.dur).toFixed(2);
    c.overflow = c.end > b[1] + 0.001 ? +(c.end - b[1]).toFixed(2) : 0;
    prevEnd = c.end; prevBeat = c.beat; byId[c.id] = c;
  }

  /* ---- mốc của một cụm từ trong clip (tỉ lệ theo số âm tiết; thay bằng mốc thật khi có alignment) ---- */
  const norm = (s) => s.toLowerCase();
  function when(id, phrase, offset) {
    const c = byId[id], t = norm(c.text), i = t.indexOf(norm(phrase));
    if (i < 0) throw new Error(`XL_TL.when: không thấy "${phrase}" trong ${id}`);
    const head = c.text.slice(0, i);
    const w = (s) => words(s) + (s.match(/[,.]/g) || []).length * 0.35;
    const k = w(head) / Math.max(1, w(c.text));
    return +(c.at + 0.12 + (c.dur - 0.12) * k + (offset || 0)).toFixed(2);
  }

  /* ---- phụ đề: tối đa 2 dòng × 42 ký tự; ngắt theo dấu câu ---- */
  function captions() {
    const out = [];
    for (const c of CLIPS) {
      const toks = c.text.match(/[^.,;]+[.,;]?\s*/g).map((s) => s.trim()).filter(Boolean);
      const chunks = []; let cur = '';
      for (const tk of toks) {
        if (cur && (cur + ' ' + tk).length > 84) { chunks.push(cur); cur = tk; } else cur = cur ? cur + ' ' + tk : tk;
      }
      if (cur) chunks.push(cur);
      const wt = chunks.map((x) => words(x) + 0.4);
      const sum = wt.reduce((a, b) => a + b, 0);
      let t = c.at;
      chunks.forEach((ch, i) => {
        const d = c.dur * wt[i] / sum;
        // ngắt dòng: tách gần giữa tại dấu phẩy/khoảng trắng
        let text = ch;
        if (ch.length > 42) {
          const mid = ch.length / 2; let best = -1, bd = 1e9;
          for (let k = 0; k < ch.length; k++) if (ch[k] === ' ') { const d2 = Math.abs(k - mid) - (/[,;]/.test(ch[k - 1]) ? 8 : 0); if (d2 < bd) { bd = d2; best = k; } }
          if (best > 0) text = ch.slice(0, best) + '\n' + ch.slice(best + 1);
        }
        out.push({ id: c.id, t0: +t.toFixed(2), t1: +(t + d).toFixed(2), text });
        t += d;
      });
    }
    return out;
  }

  g.XL_TL = {
    TOTAL, SCENES, BEATS, CLIPS, byId,
    at: (id, o) => +(byId[id].at + (o || 0)).toFixed(2),
    end: (id) => byId[id].end,
    when, captions,
    sc: (k) => SCENES[k], beat: (k) => BEATS[k],
  };
})(typeof window !== 'undefined' ? window : globalThis);
