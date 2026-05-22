// BondBloom Master Coordinator Script

const BondBloomApp = {
  userName: '',
  relation: '',
  activeSection: 'sec-words',

  init() {
    this.bindWelcomeEvents();
    this.bindAppEvents();
    this.setupScrollObserver();
    this.startFloatingHeartsSpawner();
  },

  // ------------------------------------------------------------------------
  // WELCOME SCREEN GATEWAY
  // ------------------------------------------------------------------------
  bindWelcomeEvents() {
    const enterBtn = document.getElementById('enter-magic-btn');
    const nameInput = document.getElementById('user-name');

    // Trigger on enter key
    nameInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        enterBtn.click();
      }
    });

    enterBtn.addEventListener('click', () => {
      const name = nameInput.value.trim();
      const relation = document.getElementById('user-relation').value;

      if (!name) {
        alert("Please enter their name to create the magic!");
        nameInput.focus();
        return;
      }

      if (!relation) {
        alert("Please select their relationship to customize the keepsake!");
        return;
      }

      this.userName = name;
      this.relation = relation;

      this.unlockMagic();
    });
  },

  unlockMagic() {
    // 1. Capitalize recipient name
    const formattedName = this.userName.charAt(0).toUpperCase() + this.userName.slice(1);
    
    // 2. Update all UI recipient name templates
    const nameLabels = document.querySelectorAll('.recipient-name');
    nameLabels.forEach(el => {
      el.textContent = formattedName;
    });

    // 3. Update Bouquet tag text
    const bouquetTag = document.getElementById('bouquet-tag-text');
    if (bouquetTag) {
      bouquetTag.textContent = `Handcrafted for ${formattedName}`;
    }

    // 4. Update Card header inside envelope
    const cardSenderSig = document.getElementById('card-sender-signature');
    cardSenderSig.textContent = 'With Love';

    // 5. Automatically adjust theme based on relation choice
    if (typeof ThemeManager !== 'undefined') {
      ThemeManager.setThemeByRelation(this.relation);
    }

    // 6. Trigger initial quote generation (Deep message)
    this.triggerNewQuote('deep');

    // 7. Auto play sound loops (interaction unlocked)
    if (typeof AudioEngine !== 'undefined') {
      AudioEngine.togglePlay();
      document.getElementById('music-pill').classList.remove('hidden');
    }

    // Reveal floating panels
    document.getElementById('theme-pill').classList.remove('hidden');

    // 8. Animate transition to Main App
    const welcomeScreen = document.getElementById('welcome-screen');
    const mainApp = document.getElementById('main-app');

    welcomeScreen.classList.add('fade-out');
    mainApp.classList.remove('hidden');

    // Launch celebratory particle hearts
    for (let i = 0; i < 25; i++) {
      setTimeout(() => this.spawnParticleHeart(), i * 50);
    }

    // Trigger Three.js redraw resizing
    setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 100);
  },

  // ------------------------------------------------------------------------
  // MAIN APP ACTIONS & BINDINGS
  // ------------------------------------------------------------------------
  bindAppEvents() {
    const generateBtn = document.getElementById('generate-quote-btn');
    const styleBtns = document.querySelectorAll('.preset-selector .preset-btn');
    const copyBtn = document.getElementById('copy-quote-btn');
    const injectBtn = document.getElementById('use-quote-btn');
    const navDotAnchors = document.querySelectorAll('.nav-dots .dot');

    // Preset Style Selectors (Deep, Poetic, Cheesy, Gratitude)
    styleBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        styleBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const style = btn.getAttribute('data-style');
        this.triggerNewQuote(style);
      });
    });

    // Manual quote generation click
    generateBtn.addEventListener('click', () => {
      const activeBtn = document.querySelector('.preset-selector .preset-btn.active');
      const style = activeBtn ? activeBtn.getAttribute('data-style') : 'deep';
      this.triggerNewQuote(style);
    });

    // Copy Quote Text
    copyBtn.addEventListener('click', () => {
      const quoteText = document.getElementById('quote-text').textContent;
      navigator.clipboard.writeText(quoteText).then(() => {
        const originalText = copyBtn.innerHTML;
        copyBtn.innerHTML = `<i class="fas fa-check"></i> Copied!`;
        setTimeout(() => {
          copyBtn.innerHTML = originalText;
        }, 1500);
      });
    });

    // Inject quote into Greeting Card inside envelope
    injectBtn.addEventListener('click', () => {
      const quoteText = document.getElementById('quote-text').textContent;
      if (typeof KeepsakeCard !== 'undefined') {
        KeepsakeCard.injectQuote(quoteText);
        
        // Show injected alert
        const originalText = injectBtn.innerHTML;
        injectBtn.innerHTML = `<i class="fas fa-check"></i> Added!`;
        setTimeout(() => {
          injectBtn.innerHTML = originalText;
          
          // Scroll down to Memory Lane section smoothly
          const photoSec = document.getElementById('sec-photo');
          if (photoSec) {
            photoSec.scrollIntoView({ behavior: 'smooth' });
          }
        }, 1000);
      }
    });

    // Clicking Dot indicators scrolls to section
    navDotAnchors.forEach(dot => {
      dot.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = dot.getAttribute('data-section');
        const sec = document.getElementById(targetId);
        if (sec) {
          sec.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  },

  triggerNewQuote(style) {
    if (typeof QuoteGenerator === 'undefined') return;

    const generatedText = QuoteGenerator.generate(this.relation, style);
    const container = document.getElementById('quote-text-container');
    
    // Clear old text and set up typing effect
    container.innerHTML = `<p class="quote-text" id="quote-text"></p>`;
    const quoteEl = document.getElementById('quote-text');
    
    this.typewriteText(quoteEl, generatedText);
  },

  // Typwriter reveal logic
  typewriteText(element, text) {
    let index = 0;
    element.textContent = '';
    
    const speed = 25; // 25ms per character
    const timer = setInterval(() => {
      if (index < text.length) {
        element.textContent += text.charAt(index);
        index++;
      } else {
        clearInterval(timer);
      }
    }, speed);
  },

  // ------------------------------------------------------------------------
  // SCROLL-ACTIVE MENU HIGHLIGHTING
  // ------------------------------------------------------------------------
  setupScrollObserver() {
    const sections = document.querySelectorAll('.app-section');
    const dots = document.querySelectorAll('.nav-dots .dot');

    const options = {
      root: document.getElementById('main-app'),
      threshold: 0.45 // Section is considered active when 45% visible
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const sectionId = entry.target.getAttribute('id');
          this.activeSection = sectionId;

          // Highlight dot indicator
          dots.forEach(dot => {
            if (dot.getAttribute('data-section') === sectionId) {
              dot.classList.add('active');
            } else {
              dot.classList.remove('active');
            }
          });

          // Trigger animation transitions on inner section glass panels
          const panels = entry.target.querySelectorAll('.animate-on-scroll');
          panels.forEach(p => {
            p.classList.add('scroll-triggered');
          });
        }
      });
    }, options);

    sections.forEach(sec => observer.observe(sec));
  },

  // ------------------------------------------------------------------------
  // FLOATING PARTICLES MANAGER
  // ------------------------------------------------------------------------
  startFloatingHeartsSpawner() {
    // Periodically spawn floating background hearts
    setInterval(() => {
      const welcomeScreen = document.getElementById('welcome-screen');
      // Limit background spawning rate depending on active screen to save memory
      if (welcomeScreen.classList.contains('fade-out')) {
        this.spawnParticleHeart();
      }
    }, 1500);
  },

  spawnParticleHeart() {
    const container = document.getElementById('hearts-container');
    if (!container) return;

    const heart = document.createElement('div');
    heart.className = 'floating-heart';
    
    // Choose random heart emoji/symbols
    const hearts = ['💖', '❤️', '🌸', '🌹', '💕', '✨'];
    heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];

    // Random styling factors
    const xPos = Math.random() * 95; // viewport percent width
    const duration = 8 + Math.random() * 10; // seconds
    const scale = 0.5 + Math.random() * 0.8;
    const rotate = Math.random() * 360;

    heart.style.left = `${xPos}%`;
    heart.style.animationDuration = `${duration}s`;
    heart.style.transform = `scale(${scale}) rotate(${rotate}deg)`;

    container.appendChild(heart);

    // Remove element once animation completes
    setTimeout(() => {
      heart.remove();
    }, duration * 1000);
  }
};

// Global helper so submodules can trigger floating hearts easily
window.createFloatingHeart = () => {
  BondBloomApp.spawnParticleHeart();
};

// Auto initialize
window.addEventListener('DOMContentLoaded', () => {
  BondBloomApp.init();
});