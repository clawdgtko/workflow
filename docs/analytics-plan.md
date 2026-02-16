# 📊 Analytics Plan - Business Plan SaaS
## Objectif: 1M€ MRR par la data

---

## 1. 🎯 SETUP ANALYTICS

### Stack Recommandée: **PostHog** (Self-hostable + Funnel natif)

| Critère | PostHog | Plausible | Amplitude |
|---------|---------|-----------|-----------|
| Funnel natif | ✅ | ❌ | ✅ |
| Session replay | ✅ | ❌ | ❌ |
| Feature flags/A-B | ✅ | ❌ | ✅ |
| Self-hosted | ✅ | ✅ | ❌ |
| Prix (10k events/mois) | Gratuit | 9€ | 2000$+ |
| **Score SaaS B2B** | **9/10** | **5/10** | **7/10** |

### Implémentation Cloudflare Workers

```javascript
// lib/analytics.js
export const posthog = {
  capture: async (event, properties = {}, distinctId = null) => {
    const payload = {
      api_key: POSTHOG_API_KEY,
      event,
      distinct_id: distinctId || properties.userId || 'anonymous',
      properties: {
        ...properties,
        $current_url: properties.url,
        $screen_width: properties.screenWidth,
        $screen_height: properties.screenHeight,
        $lib: 'cloudflare-worker',
        timestamp: new Date().toISOString(),
      },
      timestamp: new Date().toISOString(),
    };

    await fetch('https://eu.posthog.com/capture/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },
};
```

```javascript
// middleware/analytics.js
export const analyticsMiddleware = async (c, next) => {
  const startTime = Date.now();
  
  // Capture pageview au début
  if (c.req.method === 'GET') {
    c.executionCtx.waitUntil(
      posthog.capture('$pageview', {
        url: c.req.url,
        path: c.req.path,
        referrer: c.req.header('referer'),
        userAgent: c.req.header('user-agent'),
        userId: c.get('user')?.id,
        sessionId: c.get('sessionId'),
      })
    );
  }
  
  await next();
  
  // Timing
  const duration = Date.now() - startTime;
  c.executionCtx.waitUntil(
    posthog.capture('api_response', {
      path: c.req.path,
      method: c.req.method,
      status: c.res.status,
      duration_ms: duration,
    })
  );
};
```

### Configuration Vue.js (Frontend)

```javascript
// plugins/posthog.js
import posthog from 'posthog-js';

export default {
  install(app) {
    posthog.init(POSTHOG_PUBLIC_KEY, {
      api_host: 'https://eu.posthog.com',
      loaded: (posthog) => {
        if (import.meta.env.DEV) posthog.debug();
      },
      capture_pageview: true,
      autocapture: true,
      session_recording: {
        maskAllInputs: true,
        maskTextSelector: '.sensitive',
      },
    });

    app.config.globalProperties.$posthog = posthog;
    app.provide('posthog', posthog);
  },
};
```

---

## 2. 📡 EVENTS À TRACKER (Funnel Complet)

### Architecture d'Events

```
Nomenclature: [section]_[action]_[context]
Exemples:
- landing_hero_cta_click
- signup_form_submit
- funnel_step_complete
- checkout_payment_success
```

### Funnel Landing Page

| Event | Trigger | Propriétés Clés |
|-------|---------|-----------------|
| `landing_page_view` | Page chargée | `utm_source`, `utm_campaign`, `landing_variant` |
| `landing_hero_cta_click` | Clic bouton principal | `cta_text`, `position` (hero/nav/floating) |
| `landing_social_proof_view` | Section visible (Intersection) | `testimonial_index`, `time_to_view` |
| `landing_pricing_toggle` | Switch mensuel/annuel | `new_plan`, `previous_plan` |
| `landing_faq_expand` | FAQ ouverte | `question_id`, `question_text` |
| `landing_exit_intent` | Souris quitte fenêtre | `scroll_depth`, `time_on_page` |

### Funnel Signup/Onboarding

| Event | Trigger | Propriétés Clés |
|-------|---------|-----------------|
| `signup_form_start` | Focus premier champ | `source_page` |
| `signup_field_error` | Validation échoue | `field_name`, `error_type` |
| `signup_submit_success` | Compte créé | `signup_method` (email/google) |
| `signup_email_confirmed` | Email validé | `time_to_confirm` (minutes) |
| `onboarding_step_view` | Étape affichée | `step_number`, `step_name`, `total_steps` |
| `onboarding_step_complete` | Étape terminée | `step_number`, `time_spent` |
| `onboarding_step_skip` | Étape ignorée | `step_number`, `reason` |
| `onboarding_complete` | Setup finalisé | `total_time`, `completion_rate` |

### Funnel Business Plan (Core)

| Event | Trigger | Propriétés Clés |
|-------|---------|-----------------|
| `funnel_start` | Début du questionnaire | `entry_point`, `referrer` |
| `funnel_step_view` | Section affichée | `step_id`, `step_name`, `progress_%` |
| `funnel_field_interaction` | Champ modifié | `field_id`, `field_type`, `time_to_interact` |
| `funnel_ai_suggestion_used` | Suggestion IA cliquée | `suggestion_type`, `field_id` |
| `funnel_save_draft` | Sauvegarde manuelle | `step_id`, `completion_%` |
| `funnel_autosave` | Auto-sauvegarde | `step_id`, `errors_count` |
| `funnel_step_complete` | Section validée | `step_id`, `time_spent`, `attempts` |
| `funnel_step_error` | Validation échoue | `step_id`, `error_fields[]` |
| `funnel_progress_25` | 25% complété | `time_elapsed` |
| `funnel_progress_50` | 50% complété | `time_elapsed`, `dropoff_risk` |
| `funnel_progress_75` | 75% complété | `time_elapsed` |
| `funnel_paywall_view` | Paywall affiché | `completion_%`, `plan_suggested` |

### Funnel Checkout / Stripe

| Event | Trigger | Propriétés Clés |
|-------|---------|-----------------|
| `checkout_initiated` | Clic "Commencer" paywall | `plan_id`, `trial_enabled`, `price_displayed` |
| `checkout_plan_selected` | Changement de plan | `plan_id`, `price`, `billing_period` |
| `checkout_trial_toggle` | Trial activé/désactivé | `trial_enabled`, `trial_price` |
| `checkout_payment_form_view` | Formulaire Stripe affiché | `payment_method_types` |
| `checkout_payment_start` | Premier champ rempli | `payment_method` |
| `checkout_payment_error` | Stripe retourne erreur | `error_code`, `error_message` |
| `checkout_payment_success` | ✅ PAIEMENT RÉUSSI | `plan_id`, `amount`, `trial_ends_at` |
| `checkout_payment_failed` | ❌ Paiement refusé | `error_code`, `retry_count` |
| `subscription_activated` | Webhook Stripe | `subscription_id`, `mrr_value` |

### Engagement Post-Achat

| Event | Trigger | Propriétés Clés |
|-------|---------|-----------------|
| `dashboard_first_visit` | Première connexion | `time_since_signup` |
| `plan_view` | Business plan ouvert | `plan_id`, `last_modified` |
| `plan_export_pdf` | Export PDF | `plan_id`, `export_time` |
| `plan_share` | Partage créé | `share_type` (link/email) |
| `ai_assistant_used` | Chat IA ouvert | `query_type`, `response_time` |
| `template_browse` | Catalogue templates | `category`, `templates_viewed` |
| `settings_upgrade_click` | Clic upgrade plan | `current_plan`, `target_plan` |

---

## 3. 📈 DASHBOARD KPIs

### North Star Metric
**MRR (Monthly Recurring Revenue)** → Target: 1M€

### Funnel Metrics (Weekly Tracking)

```sql
-- Vue funnel conversion (à implémenter dans D1/PostHog)
WITH funnel_stages AS (
  SELECT 
    COUNT(DISTINCT CASE WHEN event = 'landing_page_view' THEN user_id END) as visitors,
    COUNT(DISTINCT CASE WHEN event = 'signup_submit_success' THEN user_id END) as signups,
    COUNT(DISTINCT CASE WHEN event = 'funnel_start' THEN user_id END) as funnel_starts,
    COUNT(DISTINCT CASE WHEN event = 'funnel_progress_50' THEN user_id END) as funnel_50pct,
    COUNT(DISTINCT CASE WHEN event = 'checkout_initiated' THEN user_id END) as checkout_starts,
    COUNT(DISTINCT CASE WHEN event = 'checkout_payment_success' THEN user_id END) as customers,
    DATE_TRUNC('week', timestamp) as week
  FROM events
  WHERE timestamp >= DATE_SUB(NOW(), INTERVAL 12 WEEK)
  GROUP BY week
)
SELECT 
  week,
  visitors,
  signups,
  ROUND(signups * 100.0 / visitors, 2) as visitor_to_signup_pct,
  funnel_starts,
  ROUND(funnel_starts * 100.0 / signups, 2) as signup_to_funnel_pct,
  funnel_50pct,
  ROUND(funnel_50pct * 100.0 / funnel_starts, 2) as funnel_completion_50pct,
  checkout_starts,
  ROUND(checkout_starts * 100.0 / funnel_starts, 2) as funnel_to_checkout_pct,
  customers,
  ROUND(customers * 100.0 / checkout_starts, 2) as checkout_conversion_pct,
  ROUND(customers * 100.0 / visitors, 2) as overall_conversion_pct
FROM funnel_stages
ORDER BY week DESC;
```

### Tableau de Bord Principal

| KPI | Formule | Target | Fréquence |
|-----|---------|--------|-----------|
| **MRR** | `SUM(active_subscriptions * plan_price)` | 1M€ | Temps réel |
| **New MRR** | MRR nouveaux clients ce mois | +50k€/mois | Mensuel |
| **Churn Rate** | `churned_customers / total_customers` | < 5% | Mensuel |
| **CAC** | `marketing_spend / new_customers` | < 100€ | Mensuel |
| **LTV** | `ARPU * gross_margin / churn_rate` | > 500€ | Trimestriel |
| **LTV/CAC Ratio** | `LTV / CAC` | > 3x | Trimestriel |
| **Payback Period** | `CAC / (ARPU * gross_margin)` | < 12 mois | Trimestriel |
| **Trial Conversion Rate** | `trial_to_paid / trial_starts` | > 30% | Hebdo |
| **Time to Value** | Temps signup → premier plan généré | < 10 min | Hebdo |
| **NPS Score** | Enquête satisfaction | > 50 | Mensuel |

### Metrics par Segment

```javascript
// Segmentation automatique dans PostHog
const cohorts = {
  'Power Users': 'completed 3+ plans',
  'At Risk': 'no login 7+ days',
  'Champions': 'NPS > 8 AND referred 1+ user',
  'Trial Users': 'in_trial = true',
  'Free Users': 'plan = free',
  'Paid Users': 'plan = paid',
  'Enterprise': 'plan = enterprise OR mrr > 500€',
};
```

### Alertes Automatiques (Slack/Email)

```javascript
// alerting/rules.js
export const alertRules = [
  {
    name: 'Conversion Rate Drop',
    condition: 'checkout_conversion_pct < 15%',
    channel: '#revenue-alerts',
    priority: 'high',
  },
  {
    name: 'Churn Spike',
    condition: 'daily_churn_rate > 0.5%',
    channel: '#retention-alerts',
    priority: 'critical',
  },
  {
    name: 'MRR Milestone',
    condition: 'mrr > 100000 AND mrr < 101000', // 100k€ crossed
    channel: '#wins',
    priority: 'celebration',
  },
  {
    name: 'Funnel Dropoff 50%',
    condition: 'funnel_50pct_completion < 40%',
    channel: '#product-alerts',
    priority: 'medium',
  },
];
```

---

## 4. 🧪 PLAN D'A/B TESTS (Priorisation)

### Framework ICE (Impact, Confidence, Effort)

| Test | Hypothèse | ICE Score | Statut |
|------|-----------|-----------|--------|
| **T1: Hero CTA** | "Essayer gratuit" vs "Créer mon business plan" | 9-8-2 = **72** | 🔴 HIGH |
| **T2: Trial Pricing** | 2,90€ vs 0€ vs 4,90€ trial | 9-7-3 = **63** | 🔴 HIGH |
| **T3: Paywall Timing** | 50% vs 75% vs 100% completion | 8-8-4 = **64** | 🔴 HIGH |
| **T4: Social Proof** | Avis clients vs logos vs chiffres | 7-8-2 = **56** | 🟡 MEDIUM |
| **T5: Funnel Steps** | 5 steps vs 8 steps vs 1 long | 8-6-5 = **48** | 🟡 MEDIUM |
| **T6: Urgency** | Compteur temps limité vs sans | 6-7-2 = **42** | 🟢 LOW |
| **T7: Email Capture** | Early vs late vs no email wall | 7-6-3 = **42** | 🟢 LOW |

### Top 3 Tests à Lancer IMMÉDIATEMENT

#### TEST #1: Hero CTA Copy (Semaine 1-2)

```javascript
// lib/experiments.js
export const experiments = {
  hero_cta_variant: {
    id: 'exp_001_hero_cta',
    variants: [
      { id: 'control', value: 'Essayer gratuitement', weight: 0.34 },
      { id: 'variant_a', value: 'Créer mon business plan', weight: 0.33 },
      { id: 'variant_b', value: 'Commencer maintenant', weight: 0.33 },
    ],
    metrics: ['signup_submit_success', 'checkout_payment_success'],
    min_sample: 1000,
    duration_days: 14,
  },
};
```

**Hypothèse:** "Créer mon business plan" > "Essayer gratuitement" (+15% conversion)
**Méthode:** PostHog Feature Flags
**Segment:** 100% nouveau trafic landing

#### TEST #2: Trial Pricing (Semaine 2-4)

| Variante | Prix Trial | Hypothèse |
|----------|------------|-----------|
| Control | 2,90€ | Baseline |
| Gratuit | 0€ | +50% top funnel, -20% qualité |
| Premium | 4,90€ | -30% volume, +40% CVR |

**Primary Metric:** Trial-to-paid conversion rate
**Secondary:** Customer LTV (90 days)

#### TEST #3: Progressive Paywall (Semaine 3-6)

```
Hypothèse: Montrer la valeur AVANT de demander l'argent

Variante A (Control): Paywall à 100% du funnel
Variante B: Preview à 100% + Paywall post-export
Variante C: Paywall à 75% + teaser final
Variante D: Freemium (1 section gratuite)
```

**Guardrail Metric:** Revenue per visitor (ne doit pas baisser >10%)

### Implementation Feature Flags

```javascript
// middleware/experiments.js
export const assignExperiment = async (c, next) => {
  const userId = c.get('user')?.id || c.get('anonymousId');
  
  // Déterminer variante via hash consistent
  const experiments = await getActiveExperiments();
  const assigned = {};
  
  for (const exp of experiments) {
    const hash = crypto.createHash('md5')
      .update(`${exp.id}:${userId}`)
      .digest('hex');
    
    const hashInt = parseInt(hash.substring(0, 8), 16);
    const variant = selectVariant(exp.variants, hashInt);
    
    assigned[exp.id] = variant.id;
    
    // Track assignment
    posthog.capture('$experiment_started', {
      experiment_id: exp.id,
      variant: variant.id,
      userId,
    });
  }
  
  c.set('experiments', assigned);
  await next();
};
```

### Calendar Tests (Roadmap)

| Semaine | Test | Owner | Success Criteria |
|---------|------|-------|------------------|
| S1-2 | Hero CTA | Product | +10% signup rate |
| S2-4 | Trial Pricing | Growth | Maintain CAC < 80€ |
| S3-6 | Paywall Timing | Product | +15% trial starts |
| S5-8 | Checkout Flow | Dev | +20% payment success |
| S7-10 | Onboarding | UX | -30% time to value |
| S9-12 | Email sequences | Marketing | +25% trial conversion |

---

## 5. 💳 STRIPE TRACKING (Revenue Analytics)

### Webhooks à Implémenter

```javascript
// routes/webhooks/stripe.js
const relevantEvents = [
  'checkout.session.completed',      // → checkout_payment_success
  'invoice.paid',                     // → MRR increment
  'invoice.payment_failed',           // → Dunning alert
  'customer.subscription.deleted',    // → Churn tracking
  'customer.subscription.updated',    // → Upgrade/downgrade
];

export const handleStripeWebhook = async (c) => {
  const event = await validateStripeSignature(c);
  
  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object;
      
      posthog.capture('subscription_activated', {
        distinct_id: session.client_reference_id,
        plan_id: session.metadata.plan_id,
        amount: session.amount_total / 100,
        currency: session.currency,
        subscription_id: session.subscription,
        customer_id: session.customer,
        mrr_value: calculateMRR(session),
      });
      
      // Update user property
      posthog.identify(session.client_reference_id, {
        plan: session.metadata.plan_id,
        mrr: calculateMRR(session),
        subscription_status: 'active',
      });
      
      break;
    }
    
    case 'invoice.paid': {
      const invoice = event.data.object;
      
      posthog.capture('invoice_paid', {
        customer_id: invoice.customer,
        amount: invoice.amount_paid / 100,
        period_start: invoice.period_start,
        period_end: invoice.period_end,
      });
      
      break;
    }
    
    case 'customer.subscription.deleted': {
      const subscription = event.data.object;
      
      posthog.capture('subscription_cancelled', {
        subscription_id: subscription.id,
        customer_id: subscription.customer,
        cancellation_reason: subscription.cancellation_details?.reason,
        months_subscribed: calculateTenure(subscription),
      });
      
      break;
    }
  }
  
  return c.json({ received: true });
};
```

### MRR Tracking Real-time

```javascript
// lib/mrr-calculator.js
export const calculateMRR = (stripeData) => {
  if (stripeData.plan.interval === 'month') {
    return stripeData.plan.amount / 100;
  }
  if (stripeData.plan.interval === 'year') {
    return (stripeData.plan.amount / 100) / 12;
  }
  return 0;
};

export const getMRRBreakdown = async () => {
  return {
    total_mrr: await calculateTotalMRR(),
    new_mrr: await calculateNewMRRThisMonth(),
    expansion_mrr: await calculateExpansionMRR(),
    contraction_mrr: await calculateContractionMRR(),
    churned_mrr: await calculateChurnedMRR(),
    by_plan: await getMRRByPlan(),
    by_country: await getMRRByCountry(),
  };
};
```

### Cohort Retention Analysis

```sql
-- Retention par cohorte (mois d'acquisition)
WITH cohorts AS (
  SELECT 
    customer_id,
    DATE_TRUNC('month', MIN(subscription_start_date)) as cohort_month
  FROM subscriptions
  GROUP BY customer_id
),
activity AS (
  SELECT 
    c.cohort_month,
    DATE_TRUNC('month', i.invoice_date) as activity_month,
    COUNT(DISTINCT c.customer_id) as active_customers
  FROM cohorts c
  JOIN invoices i ON c.customer_id = i.customer_id
  WHERE i.status = 'paid'
  GROUP BY 1, 2
)
SELECT 
  cohort_month,
  PERIOD_DIFF(activity_month, cohort_month) as months_since_signup,
  active_customers,
  ROUND(active_customers * 100.0 / 
    FIRST_VALUE(active_customers) OVER (
      PARTITION BY cohort_month 
      ORDER BY activity_month
    ), 2
  ) as retention_pct
FROM activity
ORDER BY cohort_month, months_since_signup;
```

---

## 6. 🎯 RECOMMANDATIONS DATA-DRIVEN

### Hypothèses à Valider (Next 30 jours)

1. **Landing Page**
   - Hypothèse: Vidéo de 60s augmente le signup de 25%
   - Test: A/B vidéo vs static
   - Metric: Visitor → Signup rate

2. **Funnel Business Plan**
   - Hypothèse: L'IA qui pré-remplit augmente la complétion de 40%
   - Test: 50% users avec AI assist vs 50% sans
   - Metric: Funnel completion rate

3. **Pricing**
   - Hypothèse: 39,80€/mois est le sweet spot (testé: 29€, 39€, 49€)
   - Test: Prix aléatoire à l'arrivée sur paywall
   - Metric: Revenue per visitor

4. **Trial**
   - Hypothèse: 24h est trop court → étendre à 7j augmente conversion
   - Test: 24h vs 7j vs 14j
   - Metric: Trial-to-paid % + LTV

### Red Flags à Surveiller

| Signal | Seuil | Action |
|--------|-------|--------|
| Churn day 0-7 | > 15% | Review onboarding |
| Funnel drop step 1 | > 50% | Simplify first step |
| Payment failure rate | > 20% | Check Stripe config |
| Support tickets / signup | > 10% | UX issue |
| NPS < 30 | Anytime | Product deep dive |

### Objectifs Q1 (Next 90 jours)

```
MRR Target: 50k€
├── New customers: 500 @ 39,80€ = 19,9k€
├── Expansion revenue: +15k€
└── Churn: < 5% monthly

Conversion Targets:
├── Landing → Signup: 15% (currently: ?)
├── Signup → Funnel Start: 80%
├── Funnel Start → Paywall: 60%
├── Paywall → Trial: 40%
└── Trial → Paid: 35%

CAC Target: < 80€
LTV Target: > 400€
LTV/CAC: > 5x
```

---

## 7. 📋 CHECKLIST IMPLEMENTATION

### Semaine 1: Setup
- [ ] Créer compte PostHog (EU)
- [ ] Installer SDK Vue.js
- [ ] Implémenter middleware Workers
- [ ] Configurer events pageview automatiques
- [ ] Déployer sur staging

### Semaine 2: Events Core
- [ ] Tracking funnel landing complet
- [ ] Tracking funnel business plan (tous les steps)
- [ ] Tracking checkout Stripe
- [ ] Setup webhooks Stripe
- [ ] Test E2E des events

### Semaine 3: Dashboards
- [ ] Créer dashboard Funnel Conversion
- [ ] Créer dashboard Revenue/MRR
- [ ] Setup alertes Slack
- [ ] Formation équipe sur les dashboards

### Semaine 4: First A/B Test
- [ ] Setup feature flags PostHog
- [ ] Lancer test Hero CTA
- [ ] Analyse première cohorte
- [ ] Présentation résultats

---

## 8. 📞 CONTACT & GOVERNANCE

**Data Analyst:** @data-analyst (to be assigned)
**Review Data:** Tous les lundis 10h
**Alertes:** #growth-alerts (Slack)
**Dashboard:** https://eu.posthog.com/project/[ID]

**Règle d'or:** *"No decision without data, no metric without action"*

---

*Document créé par le Data Analyst - Version 1.0*
*Objectif: 1M€ MRR. Let's make it happen with data.* 🚀
