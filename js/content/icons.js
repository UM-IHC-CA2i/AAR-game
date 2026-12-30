/* Room icons per job theme (24x24 SVG paths, stroked). ML.icon(kind) uses the current theme's
   icon when there is one here, else the base icon in js/map.js. Arcade (before a job is picked) uses the base set. */
ML.content.icons = {
  // Night Shift: the hospital at night.
  att: {
    task: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M6 11h3l1.5-3 2 6 1.5-3H18M9 21h6M12 17v4"/>',  // monitor
    quick: '<rect x="4" y="6" width="16" height="12" rx="2"/><path d="M7 10h7M7 13h4M17 9.5v5"/>',               // pager
    event: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/>', // phone
    cache: '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 10h2a2.5 2.5 0 0 1 0 5h-2M8 3v3M12 3v3"/>', // coffee
    hazard: '<path d="M6 18v-6a6 6 0 0 1 12 0v6"/><path d="M4 18h16v3H4zM12 2v2M3.5 6L5 7.5M20.5 6L19 7.5"/>',  // alarm light
    chest: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M12 10v7M8.5 13.5h7"/>', // supply bag
    mystery: '<path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M4 21h16"/><path d="M10 9.5a2 2 0 1 1 2.5 1.9c-.6.2-1 .6-1 1.3M12 15.5h.01"/>', // door
    shop: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 6h5M8 10h5M8 14h5M16 6v8M8 18h8"/>'      // vending machine
  },
  // Lab Notebook: the research lab.
  res: {
    task: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.5 15h9"/>',                       // flask
    quick: '<circle cx="12" cy="14" r="7"/><path d="M12 14l3-3M10 3h4M12 3v4M18.5 7.5L20 6"/>',                  // stopwatch
    event: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',                          // email
    cache: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4M10 10h4v4h-4z"/>', // chip
    hazard: '<path d="M9 3h6M10 3v15a2 2 0 0 0 4 0V3"/><path d="M10 9l2 2-1.5 2 3.5 1M17 13l3-1M17 17l3 2M4 13l3 1"/>', // cracked tube
    chest: '<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',                               // sample box
    mystery: '<path d="M5 3h12a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2z"/><path d="M5 19a2 2 0 0 1 2-2h12M10 7.5a2 2 0 1 1 2.5 1.9c-.6.2-1 .6-1 1.3M12 13.5h.01"/>', // notebook
    shop: '<path d="M3 4h2l2.5 11h10L20 8H6.5"/><circle cx="9" cy="19" r="1.5"/><circle cx="16" cy="19" r="1.5"/>' // cart
  },
  // Slope Trail: the mountain.
  edu: {
    task: '<path d="M6 21V3l12 5-12 5"/>',                                                                      // gate flag
    quick: '<path d="M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5"/>',     // snowflake
    event: '<path d="M12 3v18M8 21h8M5 5h11l2 2-2 2H5zM19 11H8l-2 2 2 2h11z"/>',                               // signpost
    cache: '<path d="M5 10h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16M8 3c-1 1.5 1 2.5 0 4M12 3c-1 1.5 1 2.5 0 4"/>', // cocoa
    hazard: '<path d="M2 20l7-12 4 6 3-4 6 10z"/><path d="M7.5 11L9 12.5 10.5 11"/>',                           // avalanche
    chest: '<path d="M7 8a5 5 0 0 1 10 0v11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z"/><path d="M10 4V3h4v1M9 13h6v4H9z"/>', // backpack
    mystery: '<path d="M3 19a9 9 0 0 1 18 0zM9 19v-3a3 3 0 0 1 6 0v3M5 14h3M16 14h3M8 10h8"/>',                // igloo
    shop: '<path d="M3 11l9-7 9 7M5 9.5V20h14V9.5M10 20v-5h4v5"/>'                                              // lodge
  },
  // Control Room: operations.
  mgr: {
    task: '<path d="M4 17a8 8 0 1 1 16 0M12 17l4-5M3 17h18"/>',                                                // gauge
    quick: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 3h6"/>',                                     // timer
    event: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14h3"/>',        // meeting
    cache: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3 3 7 3s7-1.3 7-3v-6"/>', // budget
    hazard: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4M12 2v2"/>',                          // alert bell
    chest: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M3 12h18M11 12v2h2v-2"/>',     // briefcase
    mystery: '<path d="M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><rect x="9.5" y="12" width="5" height="4" rx="1"/><path d="M10.5 12v-1.5a1.5 1.5 0 0 1 3 0V12"/>', // locked file
    shop: '<path d="M4 4h16v4H4zM5 8v12h14V8"/><path d="M14 11.5h-3a1.25 1.25 0 0 0 0 2.5h2a1.25 1.25 0 0 1 0 2.5h-3M12 10v1.5M12 16.5V18"/>' // vendor
  }
};
