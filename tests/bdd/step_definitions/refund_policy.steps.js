const assert = require('assert');
const { Given, When, Then } = require('@cucumber/cucumber');
const { calculateRefundPolicy } = require('../../../backend/utils/refundPolicy');

Given('a confirmed booking with paid amount {float} EGP', function (amount) {
  this.amountPaid = amount;
});

Given('the event starts in {float} hours', function (hours) {
  this.now = new Date('2026-12-20T12:00:00Z');
  this.eventDate = new Date(this.now.getTime() + hours * 3600000);
});

When('the attendee requests a cancellation refund calculation', function () {
  this.result = calculateRefundPolicy(this.eventDate, this.amountPaid, this.now);
});

Then('the refund rate should be {float}', function (expectedRate) {
  assert.strictEqual(this.result.refundRate, expectedRate);
});

Then('the refund amount should be {float} EGP', function (expectedAmount) {
  assert.strictEqual(this.result.refundAmount, expectedAmount);
});

Then('the policy label should be {string}', function (expectedLabel) {
  assert.strictEqual(this.result.policyLabel, expectedLabel);
});
