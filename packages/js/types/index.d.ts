export interface PlatformConfig {
  readonly id?: string;
  readonly name?: string;
  readonly percentFee: number;
  readonly perTicketFee: number;
  readonly monthlyFee: number;
  readonly freeForFreeEvents?: boolean;
  readonly note?: string;
}

export interface FeeInput {
  ticketPrice: number;
  tickets: number;
  eventsPerYear?: number;
}

export interface PlatformFeeBreakdown {
  perTicket: number;
  perEvent: number;
  monthly: number;
  annual: number;
  effectiveRatePct: number;
}

export interface ComparisonResult {
  input: {
    ticketPrice: number;
    tickets: number;
    eventsPerYear: number;
    annualGross: number;
  };
  platforms: {
    whosin: PlatformFeeBreakdown;
    eventbrite: PlatformFeeBreakdown;
    luma: PlatformFeeBreakdown;
    meetup: PlatformFeeBreakdown;
  };
  savingsWithWhosIn: {
    vsEventbrite: number;
    vsLuma: number;
    vsMeetup: number;
  };
}

export declare const PLATFORMS: {
  readonly whosin: PlatformConfig;
  readonly eventbrite: PlatformConfig;
  readonly luma: PlatformConfig;
  readonly meetup: PlatformConfig;
};

export declare function calculatePlatformFee(
  platform: PlatformConfig,
  input: FeeInput,
): PlatformFeeBreakdown;

export declare function calculateStripeFee(input: {
  ticketPrice: number;
  tickets: number;
  percentRate?: number;
  fixedFee?: number;
}): { perTicket: number; perEvent: number };

export declare function compareEventFees(input: FeeInput): ComparisonResult;

export declare function breakEvenTicketPrice(opts: {
  percentA: number;
  flatFeeB: number;
}): number;
