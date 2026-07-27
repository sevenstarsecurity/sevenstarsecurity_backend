import {
  NewsletterSubscriber,
  ContactSubmission,
  ContactSector,
  ContactStatus,
} from "@prisma/client";

// ── Email & Communication Provider Interfaces (Future Integration) ────────────

export type EmailProviderDriver = "SMTP" | "AWS_SES" | "RESEND" | "SENDGRID" | "MAILCHIMP";

export interface EmailPayload {
  to: string | string[];
  subject: string;
  bodyHtml: string;
  bodyText?: string;
  from?: string;
  replyTo?: string;
  tags?: string[];
}

export interface IEmailProvider {
  name: EmailProviderDriver;
  sendEmail(payload: EmailPayload): Promise<{ success: boolean; messageId?: string }>;
}

export interface ICrmIntegration {
  name: string;
  syncContact(contact: ContactSubmission): Promise<{ success: boolean; crmId?: string }>;
}

export interface ISmsProvider {
  sendSms(to: string, message: string): Promise<{ success: boolean; smsId?: string }>;
}

// ── Newsletter Input & Query DTOs ──────────────────────────────────────────────

export interface SubscribeNewsletterInput {
  email: string;
}

export interface UnsubscribeNewsletterInput {
  unsubscribeToken: string;
}

export interface NewsletterQueryInput {
  page?: number;
  limit?: number;
  search?: string;
  status?: "subscribed" | "unsubscribed" | "all";
}

// ── Contact Input & Query DTOs ──────────────────────────────────────────────────

export interface CreateContactInput {
  name: string;
  email: string;
  phone: string;
  sector: ContactSector;
  details: string;
}

export interface UpdateContactStatusInput {
  status: ContactStatus;
}

export interface BulkUpdateContactStatusInput {
  ids: string[];
  status: ContactStatus;
}

export interface ContactQueryInput {
  page?: number;
  limit?: number;
  search?: string;
  sector?: ContactSector;
  status?: ContactStatus | "all";
  startDate?: string;
  endDate?: string;
}

// ── Statistics Response Type ───────────────────────────────────────────────────

export interface CommunicationStats {
  newsletter: {
    totalSubscribers: number;
    activeSubscribers: number;
    unsubscribed: number;
    todaySubscribers: number;
  };
  contact: {
    totalContacts: number;
    newContacts: number;
    readContacts: number;
    archivedContacts: number;
    mostSelectedSector: string | null;
  };
}

// ── Entity Responses ───────────────────────────────────────────────────────────

export type NewsletterSubscriberResponse = NewsletterSubscriber;
export type ContactSubmissionResponse = ContactSubmission;
