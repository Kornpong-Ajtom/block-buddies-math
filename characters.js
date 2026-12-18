// Original Copyright-Safe "Block Buddies" (แก๊งบล็อกหรรษา) Visual Renderer
// Every character has original names, kawaii two-eye faces, accessories, and smart layouts (0-100).

const BlockBuddies = (() => {
  const ROSTER = {
    0: {
      num: 0,
      name: 'น้องศูนย์เมฆน้อย',
      color: '#cbd5e1',
      border: '#64748b',
      badge: '#64748b',
      hat: '☁️',
      unlockStars: 0
    },
    1: {
      num: 1,
      name: 'น้องหนึ่งต้นกล้า',
      color: '#ff5964',
      border: '#b91c1c',
      badge: '#ef4444',
      hat: '🌱',
      unlockStars: 0,
      cols: 1,
      rows: 1,
      cells: [[1, 1]],
      faceRow: 1
    },
    2: {
      num: 2,
      name: 'น้องสองส้มจี๊ด',
      color: '#ff9f1c',
      border: '#c2410c',
      badge: '#f97316',
      hat: '🎀',
      unlockStars: 0,
      cols: 1,
      rows: 2,
      cells: [[1, 1], [1, 2]],
      faceRow: 1
    },
    3: {
      num: 3,
      name: 'น้องสามดาวน้อย',
      color: '#facc15',
      border: '#a16207',
      badge: '#eab308',
      hat: '⭐',
      unlockStars: 0,
      cols: 1,
      rows: 3,
      cells: [[1, 1], [1, 2], [1, 3]],
      faceRow: 1
    },
    4: {
      num: 4,
      name: 'น้องสี่ใบโคลเวอร์',
      color: '#22c55e',
      border: '#15803d',
      badge: '#16a34a',
      hat: '🍀',
      unlockStars: 3,
      cols: 2,
      rows: 2,
      cells: [[1, 1], [2, 1], [1, 2], [2, 2]],
      faceRow: 1
    },
    5: {
      num: 5,
      name: 'น้องห้าฟ้าใส',
      color: '#38bdf8',
      border: '#0369a1',
      badge: '#0284c7',
      hat: '☁️',
      unlockStars: 6,
      cols: 2,
      rows: 3,
      cells: [[1, 1], [1, 2], [2, 2], [1, 3], [2, 3]],
      faceRow: 2
    },
    6: {
      num: 6,
      name: 'น้องหกโน้ตเพลง',
      color: '#6366f1',
      border: '#3730a3',
      badge: '#4f46e5',
      hat: '🎵',
      unlockStars: 10,
      cols: 2,
      rows: 3,
      cells: [[1, 1], [2, 1], [1, 2], [2, 2], [1, 3], [2, 3]],
      faceRow: 1
    },
    7: {
      num: 7,
      name: 'น้องเจ็ดซากุระ',
      color: '#a855f7',
      border: '#6b21a8',
      badge: '#9333ea',
      hat: '🌸',
      unlockStars: 14,
      cols: 2,
      rows: 4,
      cells: [[1, 1], [1, 2], [2, 2], [1, 3], [2, 3], [1, 4], [2, 4]],
      faceRow: 2
    },
    8: {
      num: 8,
      name: 'น้องแปดเบอร์รี',
      color: '#ec4899',
      border: '#9d174d',
      badge: '#db2777',
      hat: '💖',
      unlockStars: 18,
      cols: 2,
      rows: 4,
      cells: [[1, 1], [2, 1], [1, 2], [2, 2], [1, 3], [2, 3], [1, 4], [2, 4]],
      faceRow: 1
    },
    9: {
      num: 9,
      name: 'น้องเก้าเพชรใส',
      color: '#14b8a6',
      border: '#0f766e',
      badge: '#0d9488',
      hat: '💎',
      unlockStars: 22,
      cols: 3,
      rows: 3,
      cells: [
        [1, 1], [2, 1], [3, 1],
        [1, 2], [2, 2], [3, 2],
        [1, 3], [2, 3], [3, 3]
      ],
      faceRow: 1
    },
    10: {
      num: 10,
      name: 'น้องสิบมงกุฎทอง',
      color: '#f59e0b',
      border: '#b45309',
      badge: '#d97706',
      hat: '👑',
      unlockStars: 28,
      cols: 2,
      rows: 5,
      cells: [
        [1, 1], [2, 1],
        [1, 2], [2, 2],
        [1, 3], [2, 3],
        [1, 4], [2, 4],
        [1, 5], [2, 5]
      ],
      faceRow: 1
    }
  };

  function createFaceElement(happy = false, compact = false) {
    const face = document.createElement('div');
    face.className = 'buddy-face';
    if (compact) {
      face.style.transform = 'scale(0.82)';
    }

    const eyes = document.createElement('div');
    eyes.className = 'face-eyes';
    const leftEye = document.createElement('span');
    leftEye.className = 'eye';
    const rightEye = document.createElement('span');
    rightEye.className = 'eye';
    eyes.append(leftEye, rightEye);

    const lower = document.createElement('div');
    lower.className = 'face-cheeks-mouth';
    const c1 = document.createElement('span');
    c1.className = 'cheek';
    const mouth = document.createElement('span');
    mouth.className = happy ? 'mouth open-smile' : 'mouth';
    const c2 = document.createElement('span');
    c2.className = 'cheek';
    lower.append(c1, mouth, c2);

    face.append(eyes, lower);
    return face;
  }

  function createFeetElement() {
    const feet = document.createElement('div');
    feet.className = 'buddy-feet';
    const f1 = document.createElement('span');
    f1.className = 'foot';
    const f2 = document.createElement('span');
    f2.className = 'foot';
    feet.append(f1, f2);
    return feet;
  }

  function createSingleUnitBuddy(num, options = {}) {
    const {
      cubeSize = 40,
      interactive = false,
      onCubeClick = null,
      happy = false,
      showHat = true
    } = options;

    const spec = ROSTER[num];
    const body = document.createElement('div');
    body.className = 'buddy-body';

    if (showHat && spec.hat) {
      const hat = document.createElement('div');
      hat.className = 'buddy-hat';
      hat.textContent = spec.hat;
      body.appendChild(hat);
    }

    const grid = document.createElement('div');
    grid.className = 'buddy-grid';
    grid.style.setProperty('--cube-size', `${cubeSize}px`);
    grid.style.gridTemplateColumns = `repeat(${spec.cols}, ${cubeSize}px)`;
    grid.style.gridTemplateRows = `repeat(${spec.rows}, ${cubeSize}px)`;

    spec.cells.forEach(([col, row], idx) => {
      const cube = document.createElement('div');
      cube.className = 'unit-cube';
      cube.style.gridColumn = String(col);
      cube.style.gridRow = String(row);
      cube.style.setProperty('--cube-color', spec.color);
      cube.style.setProperty('--cube-border', spec.border);
      cube.dataset.value = '1';
      cube.dataset.cubeIdx = String(idx);

      if (interactive && typeof onCubeClick === 'function') {
        cube.addEventListener('click', (e) => {
          e.stopPropagation();
          onCubeClick(cube, 1);
        });
      }
      grid.appendChild(cube);
    });

    // Place face cleanly across the full row specified by faceRow
    const faceWrap = document.createElement('div');
    faceWrap.style.gridColumn = `1 / span ${spec.cols}`;
    faceWrap.style.gridRow = String(spec.faceRow);
    faceWrap.style.position = 'relative';
    faceWrap.style.pointerEvents = 'none';
    faceWrap.style.zIndex = '5';
    faceWrap.appendChild(createFaceElement(happy, cubeSize <= 28));
    grid.appendChild(faceWrap);

    body.appendChild(grid);
    body.appendChild(createFeetElement());
    return body;
  }

  function createTenBar(options = {}) {
    const {
      barHeight = 132,
      barWidth = 40,
      interactive = false,
      onCubeClick = null,
      happy = false
    } = options;

    const wrap = document.createElement('div');
    wrap.className = 'ten-bar-wrap';

    const bar = document.createElement('div');
    bar.className = 'ten-bar';
    bar.style.height = `${barHeight}px`;
    bar.style.width = `${barWidth}px`;
    bar.dataset.value = '10';

    for (let i = 0; i < 8; i++) {
      const seg = document.createElement('div');
      seg.className = 'ten-bar-segment';
      bar.appendChild(seg);
    }

    const faceWrap = document.createElement('div');
    faceWrap.className = 'ten-bar-face';
    faceWrap.appendChild(createFaceElement(happy, true));
    bar.appendChild(faceWrap);

    const lbl = document.createElement('div');
    lbl.className = 'ten-bar-label';
    lbl.textContent = '10';
    bar.appendChild(lbl);

    if (interactive && typeof onCubeClick === 'function') {
      bar.addEventListener('click', (e) => {
        e.stopPropagation();
        onCubeClick(bar, 10);
      });
    }

    wrap.appendChild(bar);
    wrap.appendChild(createFeetElement());
    return wrap;
  }

  /**
   * Renders any number 0..100 as an adorable Block Buddy (or Tens + Ones team).
   */
  function render(num, options = {}) {
    const n = Math.max(0, Math.min(100, Math.round(num)));
    const {
      size = 'md', // 'xs' | 'sm' | 'md' | 'lg'
      showBadge = true,
      interactive = false,
      onCubeClick = null,
      happy = false,
      idleClass = 'idle',
      extraClass = ''
    } = options;

    const group = document.createElement('div');
    group.className = `buddy-group ${idleClass} ${extraClass}`.trim();
    group.dataset.number = String(n);

    // Choose cube sizing gracefully depending on number magnitude and requested size
    const sizeMap = { xs: 20, sm: 28, md: 38, lg: 44 };
    let cubeSize = sizeMap[size] || 38;
    if (n >= 20 && size === 'md') cubeSize = 30;
    if (n >= 50 && size === 'md') cubeSize = 26;

    const badgeColor =
      n <= 10
        ? ROSTER[n].badge
        : n % 10 === 0
          ? '#d97706'
          : ROSTER[n % 10].badge;

    if (showBadge) {
      const badge = document.createElement('div');
      badge.className = 'buddy-badge';
      badge.style.setProperty('--buddy-badge', badgeColor);
      badge.textContent = String(n);
      group.appendChild(badge);
    }

    const cluster = document.createElement('div');
    cluster.className = 'buddy-cluster';

    if (n === 0) {
      const zeroEl = document.createElement('div');
      zeroEl.className = 'zero-buddy';
      zeroEl.appendChild(createFaceElement(happy, false));
      cluster.appendChild(zeroEl);
    } else if (n <= 10) {
      cluster.appendChild(
        createSingleUnitBuddy(n, {
          cubeSize,
          interactive,
          onCubeClick,
          happy,
          showHat: size !== 'xs'
        })
      );
    } else {
      // Composite Base-10 representation (11..100): Ten-Bars + Ones Buddy!
      const tens = Math.floor(n / 10);
      const ones = n % 10;

      const tensWrap = document.createElement('div');
      tensWrap.style.display = 'flex';
      tensWrap.style.alignItems = 'flex-end';
      tensWrap.style.gap = tens >= 5 ? '4px' : '6px';
      tensWrap.style.flexWrap = 'wrap';
      tensWrap.style.maxWidth = tens >= 6 ? '220px' : 'none';
      tensWrap.style.justifyContent = 'center';

      const barHeight = tens >= 5 ? 96 : size === 'lg' ? 142 : 120;
      const barWidth = tens >= 5 ? 30 : size === 'lg' ? 42 : 36;

      for (let i = 0; i < tens; i++) {
        tensWrap.appendChild(
          createTenBar({
            barHeight,
            barWidth,
            interactive,
            onCubeClick,
            happy
          })
        );
      }
      cluster.appendChild(tensWrap);

      if (ones > 0) {
        cluster.appendChild(
          createSingleUnitBuddy(ones, {
            cubeSize: Math.min(cubeSize, 32),
            interactive,
            onCubeClick,
            happy,
            showHat: true
          })
        );
      }
    }

    group.appendChild(cluster);
    return group;
  }

  function getRosterList() {
    return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => ROSTER[n]);
  }

  function getBuddyName(num) {
    if (ROSTER[num]) return ROSTER[num].name;
    return `แก๊งบล็อกเลข ${num}`;
  }

  return {
    ROSTER,
    render,
    getRosterList,
    getBuddyName
  };
})();
