(() => {
  const header = document.getElementById("header");
  const burger = document.getElementById("burger");
  const mobileMenu = document.getElementById("mobile-menu");
  const mobileCta = document.getElementById("mobile-cta");
  const navLinks = document.querySelectorAll("[data-nav]");
  const sections = [...document.querySelectorAll("section[id], footer[id]")];

  const closeMenu = () => {
    burger.classList.remove("is-open");
    mobileMenu.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
  };

  burger.addEventListener("click", () => {
    const open = burger.classList.toggle("is-open");
    mobileMenu.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
  });

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", () => closeMenu());
  });

  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 16);
    mobileCta.classList.toggle("is-visible", y > 420);

    let current = "hero";
    sections.forEach((section) => {
      if (y >= section.offsetTop - 140) current = section.id;
    });
    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("href") === `#${current}`);
    });
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
  );

  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
})();

(() => {
  const form = document.querySelector("#order-form form");
  const phone = document.querySelector("#order-form input[name='phone']");
  const thanks = document.getElementById("order-form-thanks");
  const thanksClose = document.getElementById("order-form-thanks-close");
  const formToMailToken = "g4kUNFY8Ri0LN7L1";
  if (!form || !phone) return;

  function formatPhone(value) {
    let digits = String(value || "").replace(/\D/g, "");
    if (!digits) return "";
    if (digits.charAt(0) === "8") digits = "7" + digits.slice(1);
    if (digits.charAt(0) !== "7") digits = "7" + digits;
    digits = digits.slice(0, 11);

    let out = "+7";
    if (digits.length > 1) out += " (" + digits.slice(1, 4);
    if (digits.length >= 4) out += ")";
    if (digits.length > 4) out += " " + digits.slice(4, 7);
    if (digits.length > 7) out += "-" + digits.slice(7, 9);
    if (digits.length > 9) out += "-" + digits.slice(9, 11);
    return out;
  }

  phone.addEventListener("focus", function () {
    if (!this.value || this.value === "+7") {
      this.value = "+7";
      window.requestAnimationFrame(() => {
        const pos = this.value.length;
        this.setSelectionRange(pos, pos);
      });
    }
  });

  phone.addEventListener("blur", function () {
    if (this.value === "+7") this.value = "";
  });

  phone.addEventListener("input", function () {
    this.value = formatPhone(this.value);
  });

  phone.value = formatPhone(phone.value || "+7");

  const showThanks = function () {
    if (!thanks) return;
    thanks.removeAttribute("hidden");
  };

  const hideThanks = function () {
    if (!thanks) return;
    thanks.setAttribute("hidden", "");
  };

  if (thanksClose) thanksClose.addEventListener("click", hideThanks);
  if (thanks) {
    thanks.addEventListener("click", function (event) {
      if (event.target === thanks) hideThanks();
    });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const nameInput = form.querySelector('input[name="name"]');
    const button = form.querySelector('button[type="submit"]');
    const name = nameInput ? nameInput.value : "";
    const phoneValue = phone.value;
    if (button) button.disabled = true;

    let settled = false;

    function finishThanks() {
      if (settled) return;
      settled = true;
      form.reset();
      showThanks();
      if (button) button.disabled = false;
    }

    // Сервер часто отвечает десятки секунд, хотя заявку уже принял.
    // Благодарность показываем сразу, отправка продолжается сама.
    const thanksTimer = window.setTimeout(finishThanks, 700);

    fetch("https://api.formtomail.ru/send", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + formToMailToken,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        title: "Новая заявка — Face Wash Bear",
        body: {
          "Имя": name,
          "Телефон": phoneValue,
          "Сайт": "facewashbear.ru"
        }
      })
    })
      .then(function (response) {
        if (!response.ok) throw new Error("status");
        return response.json();
      })
      .then(function () {
        window.clearTimeout(thanksTimer);
        finishThanks();
      })
      .catch(function () {
        if (settled) return;
        window.clearTimeout(thanksTimer);
        if (button) button.disabled = false;
      });
  });
})();

(() => {
  const widget = document.getElementById("cookies-widget");
  const accept = document.getElementById("cookies-accept");
  if (!widget || !accept) return;

  if (window.localStorage.getItem("cookies_accepted") === "true") {
    widget.setAttribute("hidden", "");
    return;
  }

  widget.removeAttribute("hidden");

  accept.addEventListener("click", function () {
    window.localStorage.setItem("cookies_accepted", "true");
    widget.classList.add("is-hiding");
    window.setTimeout(function () {
      widget.setAttribute("hidden", "");
    }, 300);
  });
})();

