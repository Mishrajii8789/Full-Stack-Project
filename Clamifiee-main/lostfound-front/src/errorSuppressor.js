// Suppress residual extension errors for clean presentation
(function() {
  
  // Override console.error to filter out extension-related errors
  const originalConsoleError = console.error;
  console.error = function(...args) {
    const message = args.join(' ');
    
    // Filter out known extension-related errors
    if (message.includes('adblock360') ||
        message.includes('filtering.') ||
        message.includes('installHook') ||
        (message.includes('Failed to load resource') && message.includes('adblock')) ||
        (message.includes('ERR_CONNECTION_TIMED_OUT') && message.includes('filtering'))) {
      return; // Suppress these errors
    }
    
    return originalConsoleError.apply(this, args);
  };
  
  // Suppress unhandled promise rejections from extension scripts
  window.addEventListener('unhandledrejection', function(event) {
    if (event.reason && event.reason.message && 
        (event.reason.message.includes('adblock') || 
         event.reason.message.includes('Failed to fetch'))) {
      event.preventDefault(); // Prevent the error from showing
    }
  });
})();