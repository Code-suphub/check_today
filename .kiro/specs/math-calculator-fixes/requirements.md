# Requirements Document

## Introduction

This specification addresses critical issues in the math tools calculators, specifically the sequence calculator and other math calculators that have picker component mismatches and missing functionality. The issues include incorrect picker value handling, missing parameter input sections, and English text display instead of Chinese.

## Requirements

### Requirement 1: Fix Sequence Calculator Picker Issues

**User Story:** As a user using the sequence calculator, I want the picker to work correctly when switching between arithmetic and geometric sequences, so that I can input the correct parameters for each sequence type.

#### Acceptance Criteria

1. WHEN a user selects "等差数列" THEN the system SHALL display arithmetic sequence parameters (首项, 公差, 项数)
2. WHEN a user selects "等比数列" THEN the system SHALL display geometric sequence parameters (首项, 公比, 项数)  
3. WHEN a user selects "斐波那契数列" THEN the system SHALL display fibonacci sequence parameters (项数)
4. WHEN the picker value changes THEN the system SHALL correctly map the index to the sequence type
5. WHEN the sequence type is displayed THEN the system SHALL show Chinese text instead of English values

### Requirement 2: Add Missing Geometric Sequence Parameters

**User Story:** As a user calculating geometric sequences, I want to input the first term and common ratio, so that I can calculate specific terms and sums.

#### Acceptance Criteria

1. WHEN geometric sequence is selected THEN the system SHALL display input fields for first term (首项)
2. WHEN geometric sequence is selected THEN the system SHALL display input fields for common ratio (公比)
3. WHEN geometric sequence is selected THEN the system SHALL display input fields for term number (项数)
4. WHEN parameters are entered THEN the system SHALL store them correctly for calculation

### Requirement 3: Fix All Math Calculator Picker Components

**User Story:** As a user using any math calculator, I want all picker components to display Chinese text and work correctly, so that I have a consistent user experience.

#### Acceptance Criteria

1. WHEN any math calculator picker is displayed THEN the system SHALL show Chinese labels
2. WHEN picker values are selected THEN the system SHALL correctly map indices to actual values
3. WHEN picker text is displayed THEN the system SHALL show meaningful Chinese descriptions
4. WHEN switching between options THEN the system SHALL update the interface correctly

### Requirement 4: Implement Proper Event Handling for Math Calculators

**User Story:** As a user interacting with math calculator pickers, I want the selections to work reliably, so that I can configure calculations properly.

#### Acceptance Criteria

1. WHEN a sequence type is selected THEN the system SHALL use dedicated event handlers
2. WHEN picker indices change THEN the system SHALL update both display and internal values
3. WHEN parameters are shown/hidden THEN the system SHALL maintain form state correctly
4. WHEN calculations are performed THEN the system SHALL use the correct parameter values