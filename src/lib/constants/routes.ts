/**
 * ROUTE MAPPING - Spatial OS Navigation
 * 
 * Maps routes to vertex indices for spatial navigation.
 * When user navigates to a route, camera flies to that vertex.
 */

export const ROUTE_TO_NODE: Record<string, 0 | 1 | 2 | 3> = {
  '/': 0,                    // Home → Mission (Top)
  '/dashboard': 0,           // Dashboard → Mission (Top)
  '/status': 0,              // Status → Mission (Top)
  '/workbench': 1,           // Workbench → Forge (Front-left)
  '/workbench/forge': 1,    // Forge → Forge (Front-left)
  '/workbench/widget': 1,    // Widgets → Forge (Front-left)
  '/workbench/logic': 1,     // Logic → Forge (Front-left)
  '/docs': 2,                // Docs → Docs (Front-right)
  '/docs/briefing': 2,       // Briefing → Docs (Front-right)
  '/docs/master-prompt': 2,  // Master Prompt → Docs (Front-right)
  '/governance': 3,          // Governance → Gov (Back)
  '/governance/monolith': 3, // Monolith → Gov (Back)
  '/settings': 3,            // Settings → Gov (Back)
  '/settings/intelligence': 3, // Intelligence → Gov (Back)
};

/**
 * Get vertex index for a given route
 */
export function getNodeForRoute(route: string): 0 | 1 | 2 | 3 | null {
  // Exact match first
  if (ROUTE_TO_NODE[route]) {
    return ROUTE_TO_NODE[route];
  }
  
  // Check if route starts with any mapped path
  for (const [path, node] of Object.entries(ROUTE_TO_NODE)) {
    if (route.startsWith(path)) {
      return node;
    }
  }
  
  // Default to HOME (no specific node)
  return null;
}

/**
 * Get route for a given vertex index
 */
export function getRouteForNode(nodeIndex: 0 | 1 | 2 | 3): string {
  const nodeRoutes: Record<0 | 1 | 2 | 3, string> = {
    0: '/dashboard',  // Mission
    1: '/workbench',  // Forge
    2: '/docs/briefing', // Docs
    3: '/governance/monolith', // Gov
  };
  
  return nodeRoutes[nodeIndex];
}




