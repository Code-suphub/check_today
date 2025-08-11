# Implementation Plan

- [x] 1. Fix sequence calculator picker component
  - Update sequence type picker to use proper index-based selection
  - Add dedicated onSequenceTypeChange event handler
  - Update sequence calculator initialization to include index and display properties
  - _Requirements: 1.4, 1.5, 4.1, 4.2_

- [x] 2. Add missing geometric sequence parameter inputs
  - Add geometric sequence parameter section in WXML with first term, common ratio, and term number inputs
  - Update conditional rendering to show geometric parameters when sequence type is 'geometric'
  - Ensure parameter inputs use the same onParameterChange handler as arithmetic sequence
  - _Requirements: 2.1, 2.2, 2.3, 2.4_

- [x] 3. Fix sequence type conditional rendering
  - Update arithmetic sequence condition to use correct sequence type value
  - Add geometric sequence condition with proper sequence type check
  - Ensure fibonacci sequence condition works correctly
  - _Requirements: 1.1, 1.2, 1.3_

- [x] 4. Update other math calculator picker components
  - Fix unit converter type picker to use Chinese labels and proper event handling
  - Fix geometry shape picker to use Chinese labels and proper event handling  
  - Fix statistics calculation type picker to use Chinese labels and proper event handling
  - _Requirements: 3.1, 3.2, 3.3, 3.4_

- [x] 5. Test math calculator picker functionality
  - Verify sequence calculator works correctly for all three sequence types
  - Test parameter input and display for each sequence type
  - Confirm all math calculator pickers display Chinese text and handle selections properly
  - _Requirements: 1.1, 1.2, 1.3, 3.1, 4.3, 4.4_