/*!
 * samples.js — Baseline 내장 표본(한국어판·영문판).
 * 표본의 기관·처리과·단위과제는 모두 가상입니다. 실제 기록관리표가 아닙니다.
 */

const HEAD = "처리과\t단위과제코드\t단위과제명\t기능유형\t업무설명\t보존기간\t책정사유\t비치여부\t비치사유\t비치기간\t보존장소\t보존방법\t공개여부\t비공개사유\t접근권한";

const DEFECT_ROWS = [
  ["기록정책과", "KA-01-001", "기록물관리 정책 수립", "고유", "기록물관리 기본계획과 연도별 시행계획을 수립하고 조정하는 업무", "영구", "기록물관리 정책의 최상위 결정으로 준영구 이상 보존 가치가 있음", "미비치", "", "", "영구기록물관리기관", "원본을 그대로 보존", "공개", "", "목록 및 원문 열람"],
  ["기록정책과", "KA-01-002", "기록관리 교육 운영", "공통", "기관 직원과 기록물관리책임자를 대상으로 하는 기록관리 교육과정을 기획하고 운영", "5년", "업무상 필요", "미비치", "", "", "기록관", "원본과 보존매체를 함께 보존", "공개", "", "목록만 열람"],
  ["보존서비스과", "KA-01-003", "기록물 평가·폐기 심의", "고유", "보존기간이 만료된 기록물의 평가심의서를 만들고 심의회를 운영", "30년", "법정 보존기간 30년이며 폐기 이력의 증빙 가치가 있음", "비치", "", "3년", "기록관", "원본을 그대로 보존", "부분공개", "", "목록만 열람"],
  ["보존서비스과", "KA-01-004", "서고 환경 점검", "고유", "서고 온습도와 해충·곰팡이 상태를 주기적으로 점검하고 기록하는 업무", "10년", "보존환경 점검 기록은 서고 관리의 근거 자료로 10년 보존", "미비치", "", "", "기록관", "스캔하여 보관", "공개", "", "목록 및 원문 열람"],
  ["운영지원과", "KA-01-005", "민원 접수·처리", "공통", "국민 신청 민원을 접수하고 처리 결과를 통지하며 이의신청을 다루는 업무", "5년", "민원 처리 결과의 확인 필요 기간이 5년임", "미비치", "", "", "기록관", "원본을 그대로 보존", "공개", "", "목록 및 원문 열람"],
  ["운영지원과", "KA-01-006", "계약·입찰 관리", "고유", "물품·용역 계약의 입찰 공고와 계약 체결·검수 과정을 관리", "5년", "", "미비치", "", "", "기록관", "원본을 그대로 보존", "공개", "", "목록 및 원문 열람"],
  ["인사과", "KA-01-007", "인사 기록 관리", "고유", "임용·승진·징계 등 인사 처분에 관한 기록을 생산하고 관리", "30년", "인사 처분은 신분과 권리에 관한 증빙으로 장기 보존 필요", "비치", "재직 확인 민원 대응", "8년", "영구기록물관리기관", "원본과 보존매체를 함께 보존", "비공개", "개인정보 포함", "목록만 열람"],
  ["기록정책과", "KA-01-008", "회의록 생산·관리", "공통", "기관 주요 회의의 회의록을 생산하고 결정사항 이행을 관리", "준영구", "기관 의사결정의 근거로 준영구 보존", "미비치", "", "", "기록관", "원본을 그대로 보존", "공개", "", "목록 및 원문 열람"],
  ["시설과", "KA-01-009", "시설 안전 점검", "고유", "청사 시설의 안전 점검 계획을 세우고 점검 결과를 기록", "3년", "시설 점검 기록은 3년간 확인 필요", "미비치", "", "", "", "원본을 그대로 보존", "공개", "", "목록 및 원문 열람"],
  ["시설과", "KA-01-009", "시설 안전 점검(사본)", "고유", "청사 시설 안전 점검 결과를 정리한 사본", "3년", "시설 점검 기록 사본으로 3년 보존", "미비치", "", "", "기록관", "원본을 그대로 보존", "공개", "", "목록 및 원문 열람"],
  ["기획예산과", "KA-01-011", "예산 편성·집행", "고유", "", "10년", "예산 편성과 집행 내역은 10년 보존", "미비치", "", "", "기록관", "원본을 그대로 보존", "공개", "", "목록 및 원문 열람"],
  ["홍보과", "KA-01-012", "홍보 콘텐츠 제작", "공통", "기관 홍보 영상과 카드뉴스를 기획하고 제작·배포하는 업무", "5년", "홍보물 제작 이력은 5년 보존", "미비치", "", "", "기록관", "원본은 폐기하고 보존매체만 보존", "공개", "", "목록 및 원문 열람"],
  ["감사과", "KA-01-013", "국정감사 대응", "고유", "국정감사 요구 자료를 준비하고 답변서를 작성·제출", "30년", "국정감사 답변은 30년 보존 대상", "미비치", "", "", "영구기록물관리기관", "원본을 그대로 보존", "공개", "", "목록 및 원문 열람"],
  ["기록정책과", "KA-01-014", "자문회의 운영", "공통", "기록관리 자문회의를 구성하고 정기 회의를 열어 자문 결과를 기준표에 반영", "10년", "자문회의 운영 기록은 10년 보존", "미비치", "", "", "기록관", "원본을 그대로 보존", "공개", "", "목록 및 원문 열람"],
  ["운영지원과", "KA-01-015", "차량 운행 일지", "공통", "차량 운행 일지 작성", "3년", "차량 운행 기록은 3년 보존", "미비치", "", "", "기록관", "원본을 그대로 보존", "공개", "", "목록 및 원문 열람"],
  ["정보화과", "KA-01-016", "전자문서 이관", "공통", "전자문서를 기록관으로 이관하고 이관 결과를 검수", "30년", "전자문서 이관 결과는 30년 보존", "미비치", "", "", "영구기록물관리기관", "원본과 보존매체를 함께 보존", "공개", "", "열람 불가"],
  ["정보화과", "KA-01-017", "웹 기록 수집", "공통", "기관 누리집과 누리소통망 게시물을 수집해 웹 기록으로 남김", "5년", "웹 기록 수집 결과는 5년 보존", "미비치", "", "", "기록관", "백업으로 보관", "공개", "", "목록만 열람"],
  ["기록정책과", "KA-01-018", "신설 업무 대응", "고유", "새로 생긴 기록관리 업무를 기준표에 반영하고 담당자를 지정", "3년", "신설 업무의 초기 대응 기록으로 3년 보존", "미비치", "", "", "기록관", "원본을 그대로 보존", "공개", "", "목록 및 원문 열람"],
];

const PREV_ROWS = [
  ["기록정책과", "KA-01-001", "기록물관리 정책 수립", "영구"],
  ["기록정책과", "KA-01-002", "기록관리 교육 운영", "5년"],
  ["보존서비스과", "KA-01-003", "기록물 평가·폐기 심의", "30년"],
  ["보존서비스과", "KA-01-004", "서고 환경 점검", "10년"],
  ["운영지원과", "KA-01-005", "민원 접수·처리", "5년"],
  ["운영지원과", "KA-01-006", "계약·입찰 관리", "5년"],
  ["인사과", "KA-01-007", "인사 기록 관리", "30년"],
  ["기록정책과", "KA-01-008", "회의록 생산·관리", "준영구"],
  ["시설과", "KA-01-009", "시설 안전 점검", "3년"],
  ["기획예산과", "KA-01-011", "예산 편성·집행", "10년"],
  ["홍보과", "KA-01-012", "홍보 콘텐츠 제작", "5년"],
  ["감사과", "KA-01-013", "국정감사 대응", "10년"],
  ["기록정책과", "KA-01-014", "자문회의 운영", "30년"],
  ["운영지원과", "KA-01-015", "차량 운행 일지", "3년"],
  ["정보화과", "KA-01-016", "전자문서 이관", "30년"],
  ["정보화과", "KA-01-017", "웹 기록 수집", "5년"],
  ["총무과", "KA-01-019", "청사 이전 사업", "30년"],
];

const CLEAN_ROWS = [
  ["기록정책과", "KB-01-001", "기록물관리 정책 수립", "고유", "기록물관리 기본계획과 연도별 시행계획을 수립하고 조정하는 업무", "영구", "기록물관리 정책의 최상위 결정으로 영구 보존 가치가 있음", "미비치", "", "", "영구기록물관리기관", "원본을 그대로 보존", "공개", "", "목록 및 원문 열람"],
  ["기록정책과", "KB-01-002", "기록관리 교육 운영", "공통", "기관 직원과 기록물관리책임자를 대상으로 교육과정을 기획·운영", "5년", "교육 운영 결과는 5년간 확인이 필요함", "미비치", "", "", "기록관", "원본과 보존매체를 함께 보존", "공개", "", "목록만 열람"],
  ["보존서비스과", "KB-01-003", "기록물 평가·폐기 심의", "고유", "보존기간이 만료된 기록물의 평가심의서를 만들고 심의회를 운영", "30년", "법정 보존기간 30년이며 폐기 이력의 증빙 가치가 있음", "비치", "폐기 이력 확인 민원 대응", "3년", "영구기록물관리기관", "원본을 그대로 보존", "부분공개", "심의 참석자 개인정보 포함", "목록만 열람"],
  ["보존서비스과", "KB-01-004", "서고 환경 점검", "고유", "서고 온습도와 해충·곰팡이 상태를 주기적으로 점검하고 기록", "10년", "보존환경 점검 기록은 서고 관리의 근거로 10년 보존", "미비치", "", "", "기록관", "원본을 그대로 보존", "공개", "", "목록 및 원문 열람"],
  ["운영지원과", "KB-01-005", "민원 접수·처리", "공통", "국민 신청 민원을 접수하고 처리 결과를 통지하는 업무", "5년", "민원 처리 결과의 확인 필요 기간이 5년임", "미비치", "", "", "기록관", "원본과 보존매체를 함께 보존", "공개", "", "목록 및 원문 열람"],
  ["운영지원과", "KB-01-006", "계약·입찰 관리", "고유", "물품·용역 계약의 입찰 공고와 계약 체결·검수 과정을 관리", "5년", "계약과 검수 기록은 5년간 확인이 필요함", "미비치", "", "", "기록관", "원본을 그대로 보존", "공개", "", "목록 및 원문 열람"],
  ["인사과", "KB-01-007", "인사 기록 관리", "고유", "임용·승진·징계 등 인사 처분에 관한 기록을 생산하고 관리", "30년", "인사 처분은 신분과 권리에 관한 증빙으로 장기 보존 필요", "비치", "재직 확인 민원 대응", "5년", "영구기록물관리기관", "원본과 보존매체를 함께 보존", "비공개", "개인정보 포함", "목록만 열람"],
  ["기록정책과", "KB-01-008", "회의록 생산·관리", "공통", "기관 주요 회의의 회의록을 생산하고 결정사항 이행을 관리", "준영구", "기관 의사결정의 근거로 준영구 보존", "미비치", "", "", "영구기록물관리기관", "원본을 그대로 보존", "공개", "", "목록 및 원문 열람"],
  ["시설과", "KB-01-009", "시설 안전 점검", "고유", "청사 시설의 안전 점검 계획을 세우고 점검 결과를 기록", "3년", "시설 점검 기록은 3년간 확인이 필요함", "미비치", "", "", "기록관", "원본을 그대로 보존", "공개", "", "목록 및 원문 열람"],
  ["기획예산과", "KB-01-011", "예산 편성·집행", "고유", "예산 편성 지침을 내려보내고 집행 내역을 점검·정리하는 업무", "10년", "예산 편성과 집행 내역은 10년 보존", "미비치", "", "", "기록관", "원본을 그대로 보존", "공개", "", "목록 및 원문 열람"],
  ["홍보과", "KB-01-012", "홍보 콘텐츠 제작", "공통", "기관 홍보 영상과 카드뉴스를 기획하고 제작·배포하는 업무", "5년", "홍보물 제작 이력은 5년 보존", "미비치", "", "", "기록관", "원본은 폐기하고 보존매체만 보존", "공개", "", "목록 및 원문 열람"],
  ["감사과", "KB-01-013", "국정감사 대응", "고유", "국정감사 요구 자료를 준비하고 답변서를 작성·제출", "30년", "국정감사 답변은 30년 보존 대상", "미비치", "", "", "영구기록물관리기관", "원본을 그대로 보존", "공개", "", "목록 및 원문 열람"],
];

const EN_HEAD = "Unit\tCode\tUnit task\tType\tDescription\tRetention\tReason\tOn-site\tOn-site reason\tOn-site period\tPlace\tMethod\tOpen\tClosed reason\tAccess";

const EN_DEFECT_ROWS = [
  ["Records policy", "KA-01-001", "Records policy planning", "own", "Sets the records management master plan and yearly implementation plans", "Permanent", "Top-level policy decision with permanent value", "No", "", "", "Permanent archives", "Keep the original", "Open", "", "Full"],
  ["Records policy", "KA-01-002", "Records training", "common", "Plans and runs records training for staff and records officers", "5", "Business need", "No", "", "", "Records centre", "Keep original and preservation copy", "Open", "", "List only"],
  ["Preservation", "KA-01-003", "Appraisal and disposal review", "own", "Prepares appraisal sheets for expired records and runs the review board", "30", "Statutory 30 years; evidence of disposal history", "Yes", "", "3", "Records centre", "Keep the original", "Partial", "", "List only"],
  ["Preservation", "KA-01-004", "Stack environment check", "own", "Checks temperature, humidity, pests and mould in the stacks on a schedule", "10", "Environment log supports stack management for 10 years", "No", "", "", "Records centre", "Store as a scan", "Open", "", "Full"],
  ["Operations", "KA-01-005", "Civil complaints", "common", "Receives civil complaints, notifies the outcome and handles appeals", "5", "Outcome needs checking for five years", "No", "", "", "Records centre", "Keep the original", "Open", "", "Full"],
  ["Operations", "KA-01-006", "Contracts and tenders", "own", "Runs tender notices, contract award and acceptance checks", "5", "", "No", "", "", "Records centre", "Keep the original", "Open", "", "Full"],
  ["HR", "KA-01-007", "Personnel records", "own", "Produces and manages appointment, promotion and disciplinary records", "30", "Personnel actions evidence status and rights", "Yes", "Employment checks", "8", "Permanent archives", "Keep original and preservation copy", "Closed", "Personal data", "List only"],
  ["Records policy", "KA-01-008", "Minutes", "common", "Produces minutes of key meetings and tracks decisions", "Semi-permanent", "Evidence of institutional decisions", "No", "", "", "Records centre", "Keep the original", "Open", "", "Full"],
  ["Facilities", "KA-01-009", "Safety inspections", "own", "Plans safety checks", "3", "Inspection records need three years", "No", "", "", "", "Keep the original", "Open", "", "Full"],
  ["Facilities", "KA-01-009", "Safety inspections (copy)", "own", "Copy of the building safety inspection results", "3", "Copy kept for three years", "No", "", "", "Records centre", "Keep the original", "Open", "", "Full"],
  ["Budget", "KA-01-011", "Budget", "own", "", "10", "Budget preparation and spending kept for ten years", "No", "", "", "Records centre", "Keep the original", "Open", "", "Full"],
  ["Communications", "KA-01-012", "Promotional content", "common", "Plans, produces and distributes promotional films and cards", "5", "Production history kept for five years", "No", "", "", "Records centre", "Dispose the original, keep the copy", "Open", "", "Full"],
  ["Audit", "KA-01-013", "Parliamentary audit", "own", "Prepares documents and replies for the parliamentary audit", "30", "Audit replies are kept for 30 years", "No", "", "", "Permanent archives", "Keep the original", "Open", "", "Full"],
  ["Records policy", "KA-01-014", "Advisory council", "common", "Forms and runs the records management advisory council", "10", "Council operations kept for ten years", "No", "", "", "Records centre", "Keep the original", "Open", "", "Full"],
  ["Operations", "KA-01-015", "Vehicle logbook", "common", "Keeps vehicle logbooks", "3", "Vehicle logs kept for three years", "No", "", "", "Records centre", "Keep the original", "Open", "", "Full"],
  ["IT", "KA-01-016", "Electronic transfer", "common", "Transfers electronic records to the records centre and checks the result", "30", "Transfer results kept for 30 years", "No", "", "", "Permanent archives", "Keep original and preservation copy", "Open", "", "No access"],
  ["IT", "KA-01-017", "Web archiving", "common", "Collects website and social posts as web records", "5", "Web captures kept for five years", "No", "", "", "Records centre", "Keep as a backup", "Open", "", "List only"],
  ["Records policy", "KA-01-018", "New task", "own", "Adds a newly created records task to the table and names an owner", "3", "Early records for the new task", "No", "", "", "Records centre", "Keep the original", "Open", "", "Full"],
];

const lines = (head, rows) => [head, ...rows.map((r) => r.join("\t"))].join("\n");

const CLEAN_EN_ROWS = [
  ["Records policy", "KB-01-001", "Records policy planning", "own", "Sets the records management master plan and yearly implementation plans", "Permanent", "Top-level records policy decision with permanent value", "No", "", "", "Permanent archives", "Keep the original", "Open", "", "Full"],
  ["Records policy", "KB-01-002", "Records training", "common", "Plans and runs records training for staff and records officers", "5", "Training results need checking for five years", "No", "", "", "Records centre", "Keep original and preservation copy", "Open", "", "List only"],
  ["Preservation", "KB-01-003", "Appraisal and disposal review", "own", "Prepares appraisal sheets for expired records and runs the review board", "30", "Statutory 30 years; evidence of disposal history", "Yes", "Disposal history enquiries", "3", "Permanent archives", "Keep the original", "Partial", "Personal data of board members", "List only"],
  ["Preservation", "KB-01-004", "Stack environment check", "own", "Checks temperature, humidity, pests and mould in the stacks on a schedule", "10", "Environment log supports stack management for ten years", "No", "", "", "Records centre", "Keep the original", "Open", "", "Full"],
  ["Operations", "KB-01-005", "Civil complaints", "common", "Receives civil complaints, notifies the outcome and handles appeals", "5", "Outcome needs checking for five years", "No", "", "", "Records centre", "Keep original and preservation copy", "Open", "", "Full"],
  ["Operations", "KB-01-006", "Contracts and tenders", "own", "Runs tender notices, contract award and acceptance checks", "5", "Contracts and acceptance records need five years", "No", "", "", "Records centre", "Keep the original", "Open", "", "Full"],
  ["HR", "KB-01-007", "Personnel records", "own", "Produces and manages appointment, promotion and disciplinary records", "30", "Personnel actions evidence status and rights", "Yes", "Employment checks", "5", "Permanent archives", "Keep original and preservation copy", "Closed", "Personal data", "List only"],
  ["Records policy", "KB-01-008", "Minutes", "common", "Produces minutes of key meetings and tracks decisions", "Semi-permanent", "Evidence of institutional decisions", "No", "", "", "Permanent archives", "Keep the original", "Open", "", "Full"],
  ["Facilities", "KB-01-009", "Safety inspections", "own", "Plans building safety inspections and records the results", "3", "Inspection records need three years", "No", "", "", "Records centre", "Keep the original", "Open", "", "Full"],
  ["Budget", "KB-01-011", "Budget", "own", "Issues budget guidance and checks how the budget is spent", "10", "Budget preparation and spending kept for ten years", "No", "", "", "Records centre", "Keep the original", "Open", "", "Full"],
  ["Communications", "KB-01-012", "Promotional content", "common", "Plans, produces and distributes promotional films and cards", "5", "Production history kept for five years", "No", "", "", "Records centre", "Dispose the original, keep the copy", "Open", "", "Full"],
  ["Audit", "KB-01-013", "Parliamentary audit", "own", "Prepares documents and replies for the parliamentary audit", "30", "Audit replies are kept for 30 years", "No", "", "", "Permanent archives", "Keep the original", "Open", "", "Full"],
];

const PREV_EN = [
  ["KA-01-001", "Records policy planning", "Permanent"],
  ["KA-01-002", "Records training", "5"],
  ["KA-01-003", "Appraisal and disposal review", "30"],
  ["KA-01-004", "Stack environment check", "10"],
  ["KA-01-005", "Civil complaints", "5"],
  ["KA-01-006", "Contracts and tenders", "5"],
  ["KA-01-007", "Personnel records", "30"],
  ["KA-01-008", "Minutes", "Semi-permanent"],
  ["KA-01-009", "Safety inspections", "3"],
  ["KA-01-011", "Budget", "10"],
  ["KA-01-012", "Promotional content", "5"],
  ["KA-01-013", "Parliamentary audit", "10"],
  ["KA-01-014", "Advisory council", "30"],
  ["KA-01-015", "Vehicle logbook", "3"],
  ["KA-01-016", "Electronic transfer", "30"],
  ["KA-01-017", "Web archiving", "5"],
  ["KA-01-019", "Building relocation project", "30"],
];

export function sample(kind, lang = "ko") {
  const en = lang === "en";
  if (kind === "clean") {
    return {
      current: en ? lines(EN_HEAD, CLEAN_EN_ROWS) : lines(HEAD, CLEAN_ROWS),
      previous: "",
      name: en ? "2026 table · tidy" : "2026년 기록관리표 · 정리된 표본",
    };
  }
  return {
    current: en ? lines(EN_HEAD, EN_DEFECT_ROWS) : lines(HEAD, DEFECT_ROWS),
    previous: en ? lines("Code\tUnit task\tRetention", PREV_EN) : lines("단위과제코드\t단위과제명\t보존기간", PREV_ROWS.map((r) => [r[1], r[2], r[3]])),
    name: en ? "2026 table · needs work" : "2026년 기록관리표 · 손볼 곳이 많은 표본",
  };
}
