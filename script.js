const content = {
  en: {
    nav: {
      problem: "Problem",
      solution: "Solution",
      features: "Features",
      security: "Security",
      pricing: "Pricing"
    },
    hero: {
      eyebrow: "Built for modern people teams",
      title: "Relationship intelligence that helps teams thrive",
      body: "Give your organization a private, structured way to understand social health, improve belonging, and reduce employee churn.",
      primaryCta: "Book a demo",
      secondaryCta: "See capabilities",
      proofOne: "Privacy-first architecture",
      proofTwo: "Works across web, desktop, and mobile",
      proofThree: "Enterprise-ready governance controls"
    },
    problem: {
      eyebrow: "The problem",
      title: "Most organizations can’t measure relationship health",
      body: "Leaders have excellent metrics for productivity, but poor visibility into trust, isolation, and social resilience. This creates retention risk, fragmented teams, and delayed interventions."
    },
    solution: {
      eyebrow: "The solution",
      title: "A unified platform for people connection insights",
      body: "Friendship App combines sentiment signals, profile context, and actionable team nudges so managers can support people before disengagement happens."
    },
    features: {
      eyebrow: "Key features",
      title: "Everything teams need to support strong relationships",
      cards: {
        analytics: {
          title: "Connection analytics",
          body: "Monitor social engagement trends at team and organization levels."
        },
        profiles: {
          title: "Rich friend profiles",
          body: "Capture shared interests, milestones, and communication preferences."
        },
        nudges: {
          title: "Actionable nudges",
          body: "Receive proactive recommendations for inclusive check-ins and follow-ups."
        },
        reporting: {
          title: "Executive reporting",
          body: "Share concise reports with HR and leadership using export-ready summaries."
        }
      }
    },
    platform: {
      eyebrow: "Cross-platform availability",
      title: "Stay connected everywhere your team works",
      web: "Web dashboard",
      desktop: "Desktop app",
      ios: "iOS app"
    },
    security: {
      eyebrow: "Privacy and security",
      title: "Designed for trust from day one",
      itemOne: "Granular workspace permissions and role-based access.",
      itemTwo: "Encryption in transit and at rest for all relationship data.",
      itemThree: "Configurable data retention and deletion controls.",
      itemFour: "Audit-ready logs for compliance and governance teams."
    },
    pricing: {
      eyebrow: "Pricing teaser",
      title: "Start with a pilot, scale with confidence",
      body: "Simple per-seat plans, annual discounts, and enterprise onboarding support. Launch a 30-day pilot with your people operations team.",
      cta: "Request pricing"
    },
    cta: {
      title: "Ready to build healthier teams?",
      body: "Talk to our team about implementing Friendship App in your organization.",
      button: "Contact sales"
    },
    footer: {
      note: "Built for secure, human-centered workplaces."
    }
  }
};

function applyLocale(locale = "en") {
  const dictionary = content[locale];
  if (!dictionary) {
    return;
  }

  const getValue = (path) =>
    path.split(".").reduce((obj, key) => (obj && obj[key] !== undefined ? obj[key] : undefined), dictionary);

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.getAttribute("data-i18n");
    const value = getValue(key);
    if (value) {
      element.textContent = value;
    }
  });
}

document.getElementById("year").textContent = new Date().getFullYear();
applyLocale("en");

window.LandingPageI18n = {
  content,
  applyLocale
};
