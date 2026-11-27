import { DailyLesson } from '@/types/curriculum';

export const MODULE_10_LESSONS: DailyLesson[] = [
  {
    day: 28,
    moduleNumber: 10,
    moduleTitleVi: 'Khối 10: Lập Bộ Báo Cáo Tài Chính & Tổng Duyệt Chu Trình Kế Toán',
    dayTitleVi: 'Ngày 28: Bảng Cân Đối Kế Toán (B01-DN) & Cân Bằng Bất Biến (Mã 270 = Mã 440)',
    estimatedMinutes: 20,
    isMilestoneDay: false,
    concepts: [
      {
        id: 'c28-1',
        titleVi: 'Cấu Trúc & Bản Chất Của Bảng Cân Đối Kế Toán (Mẫu B01-DN / B01a-DNN)',
        summaryVi: 'Bảng CĐKT phản ánh toàn bộ giá trị tài sản và nguồn hình thành tài sản tại một thời điểm nhất định (báo cáo thời điểm).',
        contentVi: 'Bảng cân đối kế toán là bức ảnh chụp toàn cảnh tình hình tài chính của doanh nghiệp vào ngày cuối cùng của kỳ kế toán (thường là ngày 31/12). Bảng gồm 2 phần đối xứng: Phần TÀI SẢN (A. Tài sản ngắn hạn + B. Tài sản dài hạn); Phần NGUỒN VỐN (C. Nợ phải trả + D. Vốn chủ sở hữu). Số liệu lấy từ số dư cuối kỳ của các tài khoản từ Loại 1 đến Loại 4 trên Bảng cân đối số phát sinh tài khoản.',
        keyTakeawayVi: 'Bảng cân đối kế toán là báo cáo thời điểm; mọi số liệu đều phản ánh trạng thái đóng băng tại ngày khóa sổ.',
      },
      {
        id: 'c28-2',
        titleVi: 'Phương Trình Cân Bằng Toán Học Bất Biến: Mã Số 270 Bằng Mã Số 440',
        summaryVi: 'TỔNG CỘNG TÀI SẢN (Mã 270) BẮT BUỘC PHẢI BẰNG TỔNG CỘNG NGUỒN VỐN (Mã 440).',
        contentVi: 'Tính cân bằng của Bảng CĐKT là nguyên lý toán học tối cao: Mã số 270 (Tổng cộng Tài sản = Mã 100 + Mã 200) PHẢI BẰNG TUYỆT ĐỐI Mã số 440 (Tổng cộng Nguồn vốn = Mã 300 + Mã 400). Nếu Mã 270 lệch so với Mã 440 dù chỉ 1 đồng, Bảng CĐKT hoàn toàn vô giá trị và bị cơ quan thuế từ chối tiếp nhận trên cổng thuế điện tử.',
        keyTakeawayVi: 'Mã số 270 = Mã số 440 là điều kiện tiên quyết kiểm tra tính hợp lệ của báo cáo tài chính.',
      },
      {
        id: 'c28-3',
        titleVi: 'Kỹ Thuật Xử Lý Các Chỉ Tiêu Ghi Âm Trên Bảng Cân Đối Kế Toán',
        summaryVi: 'Hao mòn TSCĐ (Mã 223), Dự phòng giảm giá (Mã 229) và Cổ phiếu quỹ (Mã 419) được ghi bằng số âm trong ngoặc đơn.',
        contentVi: 'Một số chỉ tiêu đặc thù làm giảm quy mô tài sản hoặc nguồn vốn được ghi bằng số âm: (1) Hao mòn lũy kế TSCĐ (Mã 223 - lấy từ số dư Có TK 214): ghi số âm để trừ bớt khỏi nguyên giá; (2) Dự phòng giảm giá hàng tồn kho (Mã 149 - lấy từ Có TK 2294): ghi số âm bên Tài sản ngắn hạn; (3) Cổ phiếu quỹ (Mã 419 - lấy từ Dư Nợ TK 419): ghi số âm bên Vốn chủ sở hữu; (4) Lợi nhuận sau thuế chưa phân phối nếu lỗ lũy kế (Mã 421): ghi số âm bên Vốn chủ sở hữu.',
        detailedTAccounts: [
          {
            accountCode: '214',
            accountNameVi: 'Hao mòn tài sản cố định (Điều chỉnh giảm TSCĐ)',
            accountClass: 2,
            normalBalance: 'CREDIT',
            isContra: true,
            contraTarget: '211',
            openingBalance: { side: 'CREDIT', amount: 120000000 },
            entries: [
              {
                id: 'm10-214-1',
                description: 'Trích khấu hao TSCĐ phục vụ quản lý cuối năm',
                amount: 30000000,
                side: 'CREDIT',
                counterAccountCode: '642',
              },
            ],
            explanationVi: 'TK 214 có số dư bên Có 150.000.000đ nhưng trình bày số âm (150.000.000) trên B01-DN để phản ánh giá trị còn lại của TSCĐ.',
          },
          {
            accountCode: '2294',
            accountNameVi: 'Dự phòng giảm giá hàng tồn kho',
            accountClass: 2,
            normalBalance: 'CREDIT',
            isContra: true,
            contraTarget: '156',
            openingBalance: { side: 'CREDIT', amount: 0 },
            entries: [
              {
                id: 'm10-2294-1',
                description: 'Lập dự phòng giảm giá hàng tồn kho cuối kỳ',
                amount: 20000000,
                side: 'CREDIT',
                counterAccountCode: '632',
              },
            ],
          },
        ],
        journalExamples: [
          {
            descriptionVi: 'Trích lập dự phòng giảm giá hàng tồn kho cuối kỳ theo VAS 02 (20.000.000đ)',
            entries: [
              { debitCredit: 'DEBIT', accountCode: '632', accountNameVi: 'Giá vốn hàng bán', amount: 20000000 },
              { debitCredit: 'CREDIT', accountCode: '2294', accountNameVi: 'Dự phòng giảm giá HTK', amount: 20000000 },
            ],
            statutoryNoteVi: 'Số dư Có TK 2294 được ghi âm tại Mã 149 (B01-DN) để phản ánh giá trị thuần có thể thực hiện được.',
          },
        ],
        keyTakeawayVi: 'Các tài khoản điều chỉnh giảm (Contra accounts) luôn được trình bày bằng số âm để hoàn trả giá trị thuần.',
      },
    ],
  },
  {
    day: 29,
    moduleNumber: 10,
    moduleTitleVi: 'Khối 10: Lập Bộ Báo Cáo Tài Chính & Tổng Duyệt Chu Trình Kế Toán',
    dayTitleVi: 'Ngày 29: Báo Cáo Kết Quả Kinh Doanh (B02) & Báo Cáo Lưu Chuyển Tiền Tệ (B03)',
    estimatedMinutes: 20,
    isMilestoneDay: false,
    concepts: [
      {
        id: 'c29-1',
        titleVi: 'Báo Cáo Kết Quả Hoạt Động Kinh Doanh (Mẫu B02-DN / B02-DNN)',
        summaryVi: 'Báo cáo thời kỳ phản ánh hiệu quả kinh doanh từ Doanh thu thuần đến Lợi nhuận sau thuế của doanh nghiệp.',
        contentVi: 'Báo cáo KQKD trình bày lũy kế từ đầu kỳ đến cuối kỳ: (1) Doanh thu bán hàng và CCDV (Mã 01); (2) Các khoản giảm trừ doanh thu (Mã 02); (3) Doanh thu thuần (Mã 10 = Mã 01 - Mã 02); (4) Giá vốn hàng bán (Mã 11); (5) Lợi nhuận gộp (Mã 20 = Mã 10 - Mã 11); (6) Doanh thu tài chính (Mã 21) & Chi phí tài chính (Mã 22); (7) Chi phí bán hàng (Mã 25) & Quản lý (Mã 26); (8) Lợi nhuận thuần từ HĐKD (Mã 30); (9) Lợi nhuận khác (Mã 40); (10) Tổng lợi nhuận trước thuế (Mã 50); (11) Chi phí thuế TNDN (Mã 51); (12) Lợi nhuận sau thuế (Mã 60).',
        detailedTAccounts: [
          {
            accountCode: '911',
            accountNameVi: 'Xác định kết quả kinh doanh',
            accountClass: 9,
            normalBalance: 'ZERO',
            openingBalance: { side: 'DEBIT', amount: 0 },
            entries: [
              { id: 'm10-911-1', description: 'Kết chuyển Doanh thu thuần TK 511', amount: 350000000, side: 'CREDIT', counterAccountCode: '511' },
              { id: 'm10-911-2', description: 'Kết chuyển Giá vốn & Chi phí QLDN', amount: 250000000, side: 'DEBIT', counterAccountCode: '632, 642' },
              { id: 'm10-911-3', description: 'Kết chuyển Chi phí thuế TNDN 8211', amount: 20000000, side: 'DEBIT', counterAccountCode: '8211' },
              { id: 'm10-911-4', description: 'Kết chuyển lãi sau thuế sang TK 4212', amount: 80000000, side: 'DEBIT', counterAccountCode: '4212' },
            ],
            explanationVi: 'TK 911 khóa sổ cân bằng tuyệt đối 350tr = 350tr, số dư cuối kỳ = 0.',
          },
        ],
        journalExamples: [
          {
            descriptionVi: 'Kết chuyển lợi nhuận sau thuế năm nay từ TK 911 sang TK 4212 (80.000.000đ)',
            entries: [
              { debitCredit: 'DEBIT', accountCode: '911', accountNameVi: 'Xác định kết quả kinh doanh', amount: 80000000 },
              { debitCredit: 'CREDIT', accountCode: '4212', accountNameVi: 'LNST chưa phân phối năm nay', amount: 80000000 },
            ],
          },
        ],
        keyTakeawayVi: 'Mã số 60 (Lợi nhuận sau thuế) trên Báo cáo KQKD phải khớp chính xác với phát sinh chuyển vào TK 4212 trên Sổ Cái.',
      },
      {
        id: 'c29-2',
        titleVi: 'Báo Cáo Lưu Chuyển Tiền Tệ (Mẫu B03-DN) & 3 Dòng Tiền Hoạt Động',
        summaryVi: 'Dòng tiền từ hoạt động kinh doanh (CFO), hoạt động đầu tư (CFI) và hoạt động tài chính (CFF).',
        contentVi: 'Báo cáo LCTT giải thích dòng tiền thực tế vào và ra khỏi doanh nghiệp qua 3 luồng: (1) Lưu chuyển tiền từ hoạt động kinh doanh: Thu tiền bán hàng, chi trả tiền mua nguyên vật liệu, trả lương nhân viên, nộp thuế; (2) Lưu chuyển tiền từ hoạt động đầu tư: Mua sắm/bán tài sản cố định, cho vay thu nợ, đầu tư góp vốn; (3) Lưu chuyển tiền từ hoạt động tài chính: Nhận vốn góp chủ sở hữu, đi vay nợ ngân hàng, trả nợ gốc vay, chia cổ tức. Mối liên hệ: Lưu chuyển tiền thuần trong kỳ (Mã 50) + Tiền đầu kỳ (Mã 60) = Tiền cuối kỳ (Mã 70).',
        keyTakeawayVi: 'Một doanh nghiệp có lãi trên B02 vẫn có thể phá sản nếu dòng tiền kinh doanh (B03) bị âm kéo dài do chôn vốn công nợ.',
      },
      {
        id: 'c29-4',
        titleVi: 'TK 82112 - Thuế TNDN Bổ Sung Theo Thuế Tối Thiểu Toàn Cầu (TT 99/2025/TT-BTC & NĐ 236/2025/NĐ-CP)',
        summaryVi: 'TT 99/2025/TT-BTC hệ thống hóa tài khoản mới TK 82112; NĐ 236/2025/NĐ-CP (hiệu lực 15/10/2025) hướng dẫn NQ 107/2023/QH15 về thuế tối thiểu toàn cầu QDMTT 15% áp dụng từ năm tài chính 2024.',
        contentVi: 'Từ Thông tư 99/2025/TT-BTC (hiệu lực 01/01/2026), Hệ thống tài khoản kế toán được cập nhật thêm tiểu khoản 82112 - "Chi phí thuế TNDN bổ sung theo thuế tối thiểu toàn cầu", nằm trong cấu trúc TK 821 (Chi phí thuế thu nhập doanh nghiệp) bên cạnh TK 8211 (chi phí thuế hiện hành) và TK 8212 (chi phí thuế thu nhập hoãn lại). Căn cứ pháp lý về thuế là Nghị định 236/2025/NĐ-CP (hiệu lực từ 15/10/2025) hướng dẫn Nghị quyết 107/2023/QH15 của Quốc hội: tập đoàn doanh nghiệp đa quốc gia có doanh thu hợp nhất ≥ 750 triệu EUR (khoảng 2 năm tài chính trở lên trong 4 năm liền trước) thuộc nghĩa vụ nộp THUẾ TỐI THIỂU TOÀN CẦU (QDMTT) với mức thuế suất hiệu dụng tối thiểu 15% trên từng cơ sở kinh doanh tại Việt Nam, áp dụng từ NĂM TÀI CHÍNH 2024. Khi phần thuế suất hiệu dụng của thành viên tại Việt Nam dưới 15%, doanh nghiệp tính thêm chi phí thuế bổ sung: Ghi Nợ TK 82112 / Có TK 3334, sau đó kết chuyển Nợ TK 911 / Có TK 82112 cùng với chi phí thuế TNDN hiện hành 8211 khi khóa sổ để xác định kết quả kinh doanh và trình bày tại chỉ tiêu chi phí thuế TNDN (Mã 51) trên Báo cáo KQKD. Doanh nghiệp không thuộc tập đoàn ≥ 750 triệu EUR không phát sinh nghĩa vụ này.',
        journalExamples: [
          {
            descriptionVi: 'Ghi nhận thuế TNDN bổ sung theo thuế tối thiểu toàn cầu QDMTT 15% (250.000.000đ)',
            entries: [
              { debitCredit: 'DEBIT', accountCode: '82112', accountNameVi: 'Chi phí thuế TNDN bổ sung (QDMTT)', amount: 250000000 },
              { debitCredit: 'CREDIT', accountCode: '3334', accountNameVi: 'Thuế thu nhập doanh nghiệp', amount: 250000000 },
            ],
            statutoryNoteVi: 'TT 99/2025/TT-BTC & NĐ 236/2025/NĐ-CP hướng dẫn NQ 107/2023/QH15.',
          },
        ],
        keyTakeawayVi: 'TK 82112 (TT 99/2025/TT-BTC) phản ánh chi phí thuế TNDN bổ sung theo thuế tối thiểu toàn cầu 15% (NĐ 236/2025/NĐ-CP hướng dẫn NQ 107/2023/QH15, áp dụng từ năm tài chính 2024) cho tập đoàn có doanh thu hợp nhất từ 750 triệu EUR.',
      },
      {
        id: 'c29-3',
        titleVi: 'Khác Biệt Về Nghĩa Vụ Nộp BCTC Giữa Thông Tư 200 & Thông Tư 133',
        summaryVi: 'Doanh nghiệp áp dụng TT 200 bắt buộc phải nộp Báo cáo LCTT; doanh nghiệp SME theo TT 133 được khuyến khích nhưng không bắt buộc.',
        contentVi: 'Theo quy định của Bộ Tài chính: Đối với doanh nghiệp áp dụng Thông tư 200/2014, Báo cáo lưu chuyển tiền tệ (Mẫu B03-DN) là BẮT BUỘC trong bộ Báo cáo tài chính năm nộp cho cơ quan thuế. Đối với doanh nghiệp SME áp dụng Thông tư 133/2016, Mẫu B03b-DNN là báo cáo KHÔNG BẮT BUỘC mà chỉ mang tính khuyến khích lập để phục vụ quản trị doanh nghiệp.',
        keyTakeawayVi: 'Nắm rõ chế độ kế toán đang áp dụng giúp doanh nghiệp SME tránh lập thừa hoặc thiếu các báo cáo bắt buộc.',
      },
    ],
  },
  {
    day: 30,
    moduleNumber: 10,
    moduleTitleVi: 'Khối 10: Lập Bộ Báo Cáo Tài Chính & Tổng Duyệt Chu Trình Kế Toán',
    dayTitleVi: 'Ngày 30: Bản Thuyết Minh BCTC (B09), Kiểm Soát Rủi Ro Thuế & Tổng Kết Chu Trình',
    estimatedMinutes: 20,
    isMilestoneDay: true,
    concepts: [
      {
        id: 'c30-1',
        titleVi: 'Bản Thuyết Minh Báo Cáo Tài Chính (Mẫu B09-DN / B09-DNN)',
        summaryVi: 'Giải trình chi tiết chính sách kế toán áp dụng, biến động tài sản, chi tiết công nợ và các sự kiện sau ngày khóa sổ.',
        contentVi: 'Bản thuyết minh BCTC là bộ phận không thể tách rời của bộ BCTC. Nó làm rõ các chính sách kế toán mà doanh nghiệp áp dụng: Kỳ kế toán, đồng tiền hạch toán (VND), chế độ kế toán (TT 200 hay TT 133), phương pháp tính giá trị hàng tồn kho (FIFO hay Bình quân), phương pháp trích khấu hao TSCĐ, và giải trình chi tiết số liệu của từng khoản mục trên Bảng CĐKT và Báo cáo KQKD.',
        keyTakeawayVi: 'Thuyết minh BCTC giúp người đọc hiểu rõ bản chất số liệu tài chính và chính sách kế toán mà doanh nghiệp tuân thủ.',
      },
      {
        id: 'c30-2',
        titleVi: 'Kiểm Soát Rủi Ro Thuế: Nhận Diện Doanh Nghiệp Có Trạng Thái MST 03 & 04',
        summaryVi: 'Tra cứu rủi ro nhà cung cấp ngừng hoạt động (03) hoặc bỏ trốn (04) để loại trừ hóa đơn bất hợp pháp.',
        contentVi: 'Trước khi nộp BCTC và quyết toán thuế năm, kế toán rà soát toàn bộ nhà cung cấp trên cổng `tracuunnt.gdt.gov.vn`: (1) Trạng thái 00: Đang hoạt động bình thường; (2) Trạng thái 03: NNT ngừng hoạt động nhưng chưa hoàn thành thủ tục đóng MST; (3) Trạng thái 04: NNT không hoạt động tại địa chỉ đã đăng ký (Doanh nghiệp bỏ trốn / Ma). Hóa đơn phát sinh sau ngày doanh nghiệp bị cơ quan thuế thông báo trạng thái 04 sẽ bị hủy bỏ giá trị khấu trừ thuế GTGT và bị loại chi phí TNDN!',
        keyTakeawayVi: 'Rà soát trạng thái mã số thuế của toàn bộ nhà cung cấp là khâu kiểm soát sống còn trước khi nộp BCTC.',
      },
      {
        id: 'c30-3',
        titleVi: 'Giảm 30% Thuế TNCN/TNDN Kỳ 2026-2027 Theo NĐ 398/2026/NĐ-CP (Điều Kiện Doanh Thu ≤ 10 Tỷ)',
        summaryVi: 'Doanh nghiệp, hộ kinh doanh và cá nhân kinh doanh có doanh thu năm không vượt 10 tỷ đồng được giảm 30% số thuế phải nộp cho kỳ tính thuế 2026 và 2027.',
        contentVi: 'Theo Nghị định 398/2026/NĐ-CP (hiệu lực 2026-10-29, chi tiết Nghị quyết 43/2026/QH16): (1) ĐIỀU KIỆN: doanh thu năm không vượt quá 10.000.000.000 VNĐ; áp dụng cho kỳ tính thuế 2026 và 2027; đối tượng gồm doanh nghiệp, hộ kinh doanh và cá nhân kinh doanh. (2) CÁCH TÍNH: giảm 30% số thuế TNCN/TNDN PHẢI NỘP; riêng TNDN được tính trên số thuế SAU ưu đãi. Ví dụ: doanh thu 8 tỷ, thuế TNDN xác định 200 triệu → thực nộp 200 triệu x 70% = 140 triệu. (3) KÊ KHAI: dùng Mẫu 01/Mẫu 02 ban hành kèm NĐ 398/2026. (4) VƯỢT NGƯỠNG: nếu doanh thu năm vượt 10 tỷ, doanh nghiệp MẤT quyền giảm và phải NỘP BỔ SUNG toàn bộ số thuế đã giảm theo Mẫu 03 NĐ 398/2026/NĐ-CP. Kế toán phải theo dõi chặt doanh thu lũy kế 12 tháng để nhận diện rủi ro vượt ngưỡng trước khi khóa sổ quyết toán.',
        journalExamples: [
          {
            descriptionVi: 'Điều chỉnh giảm 30% thuế TNDN tạm nộp (60.000.000đ trên tổng 200.000.000đ) khi quyết toán kỳ 2026 theo NĐ 398/2026',
            entries: [
              { debitCredit: 'DEBIT', accountCode: '3334', accountNameVi: 'Thuế TNDN phải nộp', amount: 60000000 },
              { debitCredit: 'CREDIT', accountCode: '8211', accountNameVi: 'Chi phí thuế TNDN hiện hành', amount: 60000000 },
            ],
            statutoryNoteVi: 'Kê khai giảm thuế theo Mẫu 01/02 NĐ 398/2026/NĐ-CP; nếu doanh thu vượt 10 tỷ nộp bổ sung Mẫu 03.',
          },
        ],
        keyTakeawayVi: 'Doanh thu ≤ 10 tỷ + kỳ tính thuế 2026/2027 → giảm 30% số thuế phải nộp (kê khai Mẫu 01/02); vượt ngưỡng → mất quyền giảm, nộp bổ sung theo Mẫu 03 NĐ 398/2026/NĐ-CP.',
      },
      {
        id: 'c30-4',
        titleVi: 'Bẫy Chuyển Kỳ 2027: GTGT 8% → 10% (NĐ 174/2025), Gia Hạn NĐ 245/2026 & Chứng Chỉ Kế Toán Trưởng TT 101/2026',
        summaryVi: 'Ba mốc hết hiệu lực vào 01/01/2027: chấm dứt giảm 2% GTGT, kết thúc gia hạn thuế NĐ 245/2026 và bắt buộc chứng chỉ kế toán trưởng mới TT 101/2026 (152h/180h, hiệu lực 5 năm).',
        contentVi: 'Kế toán phải kiểm soát 3 mốc chuyển giao sang năm 2027: (1) HẾT GIẢM 2% GTGT: NĐ 174/2025/NĐ-CP chỉ áp dụng đến 31/12/2026; từ 01/01/2027 thuế suất GTGT quay về 10% (hộ kinh doanh hàng hóa từ 0,8% về 1%) — hóa đơn xuất từ 01/01/2027 không được ghi thuế suất 8%. (2) HẾT GIA HẠN THUẾ NĐ 245/2026: hiệu lực từ 27/06/2026 đến 30/12/2026 (gia hạn GTGT/TNCN quý II → 02/11/2026, quý III → 30/12/2026; TNDN tạm nộp quý II/III và 50% tiền thuê đất) — phải nộp đơn trước 02/11/2026 và không kéo dài sang 2027. (3) CHỨNG CHỈ KẾ TOÁN TRƯỞNG TT 101/2026/TT-BTC (ban hành 15/07/2026, hiệu lực 01/01/2027, thay TT 199/2011, TT 12/2016 & TT 15/2017): bắt buộc chứng chỉ mới có giá trị 5 năm với chương trình bồi dưỡng 152 giờ (người đã có chứng chỉ cũ) hoặc 180 giờ (người học mới) gồm TT 99/2025, thuế 2025–2026, NĐ 254/2026 và NĐ 236/2025; phải hoàn thành trước 31/12/2026 theo Luật Kế toán 88/2015.',
        keyTakeawayVi: 'Trước 31/12/2026: chuẩn bị đổi thuế suất GTGT 8% → 10% từ 01/01/2027, hoàn tất nộp thuế gia hạn NĐ 245/2026 trước 30/12/2026 và hoàn thành chứng chỉ kế toán trưởng TT 101/2026 (152h/180h).',
      },
    ],
  },
];
