// ============================================
// 1. TÊN KHÁCH MỜI
// ============================================

const guestName = "Bạn";

const queryName = new URLSearchParams(
  window.location.search
).get("to");

const guestElement = document.getElementById("guestName");

if (guestElement) {
  guestElement.textContent = queryName || guestName;
}


// ============================================
// 2. QUẢN LÝ TRANG
// ============================================

const pages = [...document.querySelectorAll(".page")];

let isTransitioning = false;

const pageIndex = id =>
  pages.findIndex(page => page.id === id);

const getActivePage = () =>
  pages.find(page => page.classList.contains("active"));

function goToPage(id) {
  if (isTransitioning) return;

  const current = getActivePage();
  const next = document.getElementById(id);

  if (!current || !next || current === next) return;

  const from = pageIndex(current.id);
  const to = pageIndex(id);
  const forward = to > from;

  let leaveClass = "soft-out";
  let enterClass = "soft-in";
  let duration = 450;

  // ========================================
  // 2 → 3 VÀ 6 → 7: CUỘN XUỐNG
  // ========================================

  if (
    (current.id === "page2" && id === "page3") ||
    (current.id === "page6" && id === "page7")
  ) {
    leaveClass = "scroll-out-up";
    enterClass = "scroll-in-up";
    duration = 650;
  }

  // QUAY LẠI: CUỘN LÊN

  else if (
    (current.id === "page3" && id === "page2") ||
    (current.id === "page7" && id === "page6")
  ) {
    leaveClass = "scroll-out-down";
    enterClass = "scroll-in-down";
    duration = 650;
  }

  // ========================================
  // 3 → 4: MỞ CUỐN SỔ
  // ========================================

  else if (current.id === "page3" && id === "page4") {
    leaveClass = "book-out";
    enterClass = "book-in";
    duration = 850;
  }

  else if (current.id === "page4" && id === "page3") {
    leaveClass = "book-out-reverse";
    enterClass = "book-in-reverse";
    duration = 850;
  }

  // ========================================
  // 4 → 5 → 6: LẬT ALBUM
  // ========================================

  else if (
    ["page4", "page5"].includes(current.id) &&
    ["page5", "page6"].includes(id) &&
    to === from + 1
  ) {
    leaveClass = "album-flip-out";
    enterClass = "album-flip-in";
    duration = 800;
  }

  // QUAY LẠI ALBUM

  else if (
    ["page5", "page6"].includes(current.id) &&
    ["page4", "page5"].includes(id) &&
    to === from - 1
  ) {
    leaveClass = "album-flip-out-reverse";
    enterClass = "album-flip-in-reverse";
    duration = 800;
  }

  // ========================================
  // 3. THỰC HIỆN CHUYỂN CẢNH
  // ========================================

  isTransitioning = true;

  next.scrollTop = 0;
  next.classList.add("active", "transition-enter");
  current.classList.add("transition-leave");

  current.classList.add(leaveClass);
  next.classList.add(enterClass);

  // Kích hoạt animation sau khi trang mới được hiển thị
  void next.offsetWidth;

  window.setTimeout(() => {
    current.classList.remove("active");

    current.classList.remove(
      "transition-leave",
      leaveClass
    );

    next.classList.remove(
      "transition-enter",
      enterClass
    );

    isTransitioning = false;
  }, duration);
}


// ============================================
// 4. CÁC NÚT ĐIỀU HƯỚNG
// ============================================

document.querySelectorAll("[data-go]").forEach(button => {
  button.addEventListener("click", () => {
    goToPage(button.dataset.go);
  });
});


// ============================================
// ============================================
// 5. MỞ PHONG BÌ TRANG 1 → 2 + PHÁT NHẠC
// ============================================

const openLetter = document.getElementById("openLetter");
const bgMusic = document.getElementById("bgMusic");

if (openLetter) {
  openLetter.addEventListener("click", function () {
    if (
      this.classList.contains("opening") ||
      isTransitioning
    ) return;

    // Phát nhạc khi khách nhấn mở thư
    if (bgMusic) {
      bgMusic.volume = 0.35;

      bgMusic.play().catch(error => {
        console.log("Lỗi phát nhạc:", error);
      });
    }

    this.classList.add("opening");
    document.body.classList.add("curtain-open");

    window.setTimeout(() => {
      goToPage("page2");

      document.body.classList.remove("curtain-open");
      this.classList.remove("opening");
    }, 1150);
  });
}

// ============================================
// 6. CUỘN DỌC Ở TRANG 2 VÀ TRANG 6
// ============================================

function isAtBottom(page) {
  return (
    page.scrollTop + page.clientHeight >=
    page.scrollHeight - 8
  );
}

// Máy tính: lăn chuột xuống cuối trang

document.addEventListener("wheel", event => {
  const page = getActivePage();

  if (!page || isTransitioning) return;

  if (
    page.id === "page2" &&
    event.deltaY > 0 &&
    isAtBottom(page)
  ) {
    goToPage("page3");
  }

  if (
    page.id === "page6" &&
    event.deltaY > 0 &&
    isAtBottom(page)
  ) {
    goToPage("page7");
  }
}, { passive: true });


// Điện thoại: vuốt lên ở cuối trang để tiếp tục

let touchStartY = 0;

document.addEventListener("touchstart", event => {
  touchStartY = event.touches[0].clientY;
}, { passive: true });

document.addEventListener("touchend", event => {
  const page = getActivePage();

  if (!page || isTransitioning) return;

  const touchEndY = event.changedTouches[0].clientY;
  const difference = touchStartY - touchEndY;

  if (difference < 55) return;

  if (
    page.id === "page2" &&
    isAtBottom(page)
  ) {
    goToPage("page3");
  }

  if (
    page.id === "page6" &&
    isAtBottom(page)
  ) {
    goToPage("page7");
  }
}, { passive: true });
