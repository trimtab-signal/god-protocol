/**
 * LAYOUT CALCULATOR - MATH DETERMINES ALL
 * 
 * Everything derives from viewport dimensions.
 * No fighting calculations. Pure mathematical relationships.
 */

export interface LayoutMetrics {
  // Viewport
  width: number;
  height: number;
  
  // Header
  headerHeight: number;
  headerPadding: number;
  
  // Footer
  footerHeight: number;
  footerPadding: number;
  footerGap: number;
  
  // Available space
  availableHeight: number;
  availableWidth: number;
  
  // Cards
  cardHeight: number;
  cardWidth: number;
  cardPadding: number;
  cardGap: number;
  
  // Typography (Tailwind classes)
  titleSize: string;
  subtitleSize: string;
  cardTitleSize: string;
  cardSubtitleSize: string;
  
  // Icons
  iconSize: string;
  cardIconSize: string;
  
  // Tetrahedron
  tetrahedronScale: number;
  tetrahedronYOffset: number;
  
  // Grid
  gridCols: number;
  gridRows: number;
}

/**
 * Calculate complete layout metrics from viewport dimensions
 * MATH DETERMINES ALL - No magic numbers, pure ratios
 */
export function calculateLayout(width: number, height: number): LayoutMetrics {
  // ============================================
  // STEP 1: HEADER (10% of height, capped)
  // ============================================
  const headerHeight = Math.min(80, Math.max(40, height * 0.1));
  const headerPadding = Math.max(16, width * 0.02); // 2% of width
  
  // ============================================
  // STEP 2: FOOTER / CARDS (Calculate what fits)
  // ============================================
  // Card minimum width determines how many columns fit
  const minCardWidth = 180;
  const maxCardWidth = 300;
  const cardGap = Math.max(8, Math.min(16, width * 0.01)); // 1% of width
  
  // Calculate how many cards fit horizontally
  const usableWidth = width - (headerPadding * 2);
  const possibleCols = Math.floor((usableWidth + cardGap) / (minCardWidth + cardGap));
  const gridCols = Math.max(1, Math.min(6, possibleCols)); // 1-6 columns
  
  // Calculate actual card width to fill space evenly
  const totalGapWidth = (gridCols - 1) * cardGap;
  const cardWidth = Math.min(maxCardWidth, (usableWidth - totalGapWidth) / gridCols);
  
  // Calculate rows needed for 7 cards (including THE MONOLITH and MISSION BRIEFING)
  const totalCards = 7;
  const gridRows = Math.ceil(totalCards / gridCols);
  
  // Card height based on available space
  // Footer takes 30% of height max, divided by rows
  const maxFooterHeight = height * 0.35;
  const footerPadding = Math.max(8, height * 0.02); // 2% of height
  const totalGapHeight = (gridRows - 1) * cardGap;
  const cardHeight = Math.max(50, (maxFooterHeight - (footerPadding * 2) - totalGapHeight) / gridRows);
  
  // Actual footer height
  const footerHeight = (cardHeight * gridRows) + totalGapHeight + (footerPadding * 2);
  
  // ============================================
  // STEP 3: AVAILABLE SPACE (What's left for tetrahedron)
  // ============================================
  const availableHeight = height - headerHeight - footerHeight;
  const availableWidth = usableWidth;
  
  // ============================================
  // STEP 4: CARD STYLING (Proportional to card size)
  // ============================================
  const cardPadding = Math.max(8, Math.min(20, cardHeight * 0.15));
  
  // Typography scales with card height
  const textScale = cardHeight / 100; // Normalize to 100px baseline
  
  let titleSize: string;
  let subtitleSize: string;
  let cardTitleSize: string;
  let cardSubtitleSize: string;
  let iconSize: string;
  let cardIconSize: string;
  
  if (textScale < 0.6) {
    titleSize = 'text-lg';
    subtitleSize = 'text-[8px]';
    cardTitleSize = 'text-xs';
    cardSubtitleSize = 'text-[8px]';
    iconSize = 'text-xl';
    cardIconSize = 'text-base';
  } else if (textScale < 0.8) {
    titleSize = 'text-2xl';
    subtitleSize = 'text-[10px]';
    cardTitleSize = 'text-sm';
    cardSubtitleSize = 'text-[10px]';
    iconSize = 'text-2xl';
    cardIconSize = 'text-lg';
  } else if (textScale < 1.0) {
    titleSize = 'text-3xl';
    subtitleSize = 'text-xs';
    cardTitleSize = 'text-base';
    cardSubtitleSize = 'text-xs';
    iconSize = 'text-3xl';
    cardIconSize = 'text-xl';
  } else {
    titleSize = 'text-4xl';
    subtitleSize = 'text-sm';
    cardTitleSize = 'text-lg';
    cardSubtitleSize = 'text-xs';
    iconSize = 'text-4xl';
    cardIconSize = 'text-2xl';
  }
  
  // ============================================
  // STEP 5: TETRAHEDRON (Centered in available space)
  // ============================================
  // Scale: Fit within the smaller of available width/height
  // Use 80% of available space for better screen fill
  const fitSize = Math.min(availableWidth, availableHeight) * 0.8;
  const tetrahedronScale = Math.max(0.5, Math.min(1.5, fitSize / 300)); // 300px = 1.0 scale baseline, larger range
  
  // Y offset: Center tetrahedron vertically between header and footer
  // In 3D space, positive Y is up. We want slight offset above center.
  const tetrahedronYOffset = 0; // Center at origin, camera will handle framing
  
  return {
    width,
    height,
    headerHeight,
    headerPadding,
    footerHeight,
    footerPadding,
    footerGap: cardGap,
    availableHeight,
    availableWidth,
    cardHeight,
    cardWidth,
    cardPadding,
    cardGap,
    titleSize,
    subtitleSize,
    cardTitleSize,
    cardSubtitleSize,
    iconSize,
    cardIconSize,
    tetrahedronScale,
    tetrahedronYOffset,
    gridCols,
    gridRows,
  };
}





