Feature: Tiered Cancellation Refund Policy
  As an event attendee
  I want cancellation refunds to follow clear time-to-event tiers
  So that early cancellations receive a full refund and late cancellations follow platform policy

  Scenario: Early cancellation 72 hours or more before event receives full refund
    Given a confirmed booking with paid amount 200 EGP
    And the event starts in 72 hours
    When the attendee requests a cancellation refund calculation
    Then the refund rate should be 1
    And the refund amount should be 200 EGP
    And the policy label should be "full_refund"

  Scenario: Mid-window cancellation between 24 and 72 hours receives 50 percent refund
    Given a confirmed booking with paid amount 200 EGP
    And the event starts in 48 hours
    When the attendee requests a cancellation refund calculation
    Then the refund rate should be 0.5
    And the refund amount should be 100 EGP
    And the policy label should be "partial_refund_50"

  Scenario: Last-minute cancellation under 24 hours receives no refund
    Given a confirmed booking with paid amount 200 EGP
    And the event starts in 12 hours
    When the attendee requests a cancellation refund calculation
    Then the refund rate should be 0
    And the refund amount should be 0 EGP
    And the policy label should be "no_refund"

  Scenario: Free or zero-paid booking receives no refund
    Given a confirmed booking with paid amount 0 EGP
    And the event starts in 100 hours
    When the attendee requests a cancellation refund calculation
    Then the refund rate should be 0
    And the refund amount should be 0 EGP
    And the policy label should be "no_refund"
