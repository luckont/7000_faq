import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    // Cuộn về tọa độ (0, 0) mỗi khi chuyển trang
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

export default ScrollToTop;