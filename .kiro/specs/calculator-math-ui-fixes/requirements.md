# Requirements Document

## Introduction

This specification addresses critical UI issues in the math tools calculator (进制转换器) that are affecting user experience. The issues include incorrect display of development notices, malformed picker components, and button text alignment problems.

## Requirements

### Requirement 1: Remove Incorrect Development Notice

**User Story:** As a user accessing the math tools calculator, I want to see the actual calculator interface instead of a "development in progress" message, so that I can use the available functionality.

#### Acceptance Criteria

1. WHEN a user navigates to any math tool calculator (calculatorType === 'math') THEN the system SHALL display the calculator interface
2. WHEN a user accesses the base converter (mathType === 'base-converter') THEN the system SHALL NOT display "其他计算器功能开发中" message
3. WHEN the calculator type is 'math' THEN the development notice condition SHALL exclude this type from showing the notice

### Requirement 2: Fix Base Converter Picker Components

**User Story:** As a user converting between number bases, I want properly functioning picker components for source and target bases, so that I can easily select the desired number systems.

#### Acceptance Criteria

1. WHEN a user views the base converter THEN the system SHALL display exactly one picker for source base selection
2. WHEN a user views the base converter THEN the system SHALL display exactly one picker for target base selection  
3. WHEN a user taps on a base picker THEN the system SHALL show a single selection interface without nested components
4. WHEN a user selects a base option THEN the system SHALL update the display text correctly
5. WHEN the picker range is defined THEN the system SHALL use proper array format with string labels

### Requirement 3: Center Button Text Vertically

**User Story:** As a user performing calculations, I want the button text to be properly centered, so that the interface looks professional and is easy to read.

#### Acceptance Criteria

1. WHEN a user views any calculator button THEN the text SHALL be vertically centered within the button
2. WHEN the convert button is displayed THEN the "转换" text SHALL be aligned to the center both horizontally and vertically
3. WHEN button styles are applied THEN the system SHALL use flexbox properties for proper alignment
4. WHEN button height is set THEN the line-height SHALL be adjusted to prevent text from appearing too high