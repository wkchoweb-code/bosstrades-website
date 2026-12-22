(function () {
  const navToggle = document.querySelector(".nav-toggle");
  const siteNav = document.querySelector(".site-nav");
  const form = document.getElementById("placement-form");
  const statusEl = document.getElementById("form-status");
  const submitBtn = document.getElementById("submit-btn");

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", function () {
      const open = siteNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    siteNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        siteNav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Open menu");
      });
    });
  }

  if (!form || !statusEl || !submitBtn) {
    return;
  }

  const fallbackMessage =
    'We could not send your inquiry just now. Please email <a href="mailto:won.cho@bosstrades.net">won.cho@bosstrades.net</a> or call <a href="tel:+12403206450">240-320-6450</a>.';

  function setStatus(kind, html) {
    statusEl.className = "form-status " + kind;
    statusEl.innerHTML = html;
  }

  const businessAddressInput = form.querySelector('[name="business_address"]');
  if (businessAddressInput) {
    businessAddressInput.addEventListener("input", function () {
      businessAddressInput.setCustomValidity("");
    });
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const honeypot = form.querySelector('[name="botcheck"]');
    if (honeypot && honeypot.checked) {
      return;
    }

    if (businessAddressInput) {
      businessAddressInput.value = String(businessAddressInput.value || "").trim();
      if (!businessAddressInput.value) {
        businessAddressInput.setCustomValidity("Please enter the business address.");
      } else {
        businessAddressInput.setCustomValidity("");
      }
    }

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const formData = new FormData(form);
    const payload = {
      access_key: "620fea2a-26b1-4fc6-9c00-75704499a381",
      subject: "New Bosstrades LLC Placement Inquiry",
      from_name: "Bosstrades LLC Website",
      botcheck: Boolean(honeypot && honeypot.checked),
      venue_name: String(formData.get("venue_name") || "").trim(),
      name: String(formData.get("name") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      phone: String(formData.get("phone") || "").trim(),
      business_address: String(formData.get("business_address") || "").trim(),
      venue_type: String(formData.get("venue_type") || "").trim(),
      notes: String(formData.get("notes") || "").trim(),
    };

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending inquiry...";
    setStatus("pending", "Sending your placement inquiry to Bosstrades LLC...");

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(function () {
        return {};
      });

      if (response.ok && result.success !== false) {
        form.reset();
        setStatus(
          "success",
          "Thank you. Bosstrades LLC received your placement inquiry. Our team will follow up shortly."
        );
      } else {
        setStatus("error", fallbackMessage);
      }
    } catch (error) {
      setStatus("error", fallbackMessage);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Send Placement Inquiry";
    }
  });
})();
