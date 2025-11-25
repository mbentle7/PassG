/**
 * Entry point for the frontend-only "Password Rules" game.
 *
 * Behavior:
 * - Listen to input events on the password field.
 * - On each change:
 *   - Update current password in local state.
 *   - Evaluate all unlocked rules against the password.
 *   - Unlock the next rule when all currently visible rules pass.
 *   - Compute an overall strength score from 0-100 based on rule coverage.
 *   - Update:
 *     - Rule cards (pass/fail state, dynamic messages).
 *     - Status summary (X of N rules satisfied).
 *     - Password strength bar.
 *
 * Constraints:
 * - Runs entirely in the browser, no network calls.
 * - Uses the Rule / RuleResult / GameContext interfaces from ./rules.
 * - Uses imperative DOM manipulation or a small virtual-DOM-like helper,
 *   but no external frameworks.
 */
import { rules, Rule, RuleResult, GameContext } from "./rules";

interface GameState {
  password: string;
  visibleRuleIds: string[];
  ruleResults: Map<string, RuleResult>;
}

class PasswordGame {
  private state: GameState = {
    password: "",
    visibleRuleIds: [], // Will be initialized in constructor
    ruleResults: new Map()
  };

  private passwordInput: HTMLInputElement;
  private statusSummary: HTMLElement;
  private strengthBar: HTMLElement;
  private rulesContainer: HTMLElement;

  constructor() {
    this.passwordInput = document.getElementById("password-input") as HTMLInputElement;
    this.statusSummary = document.getElementById("status-summary") as HTMLElement;
    this.strengthBar = document.querySelector(".strength-fill") as HTMLElement;
    this.rulesContainer = document.getElementById("rules-container") as HTMLElement;

    // Initialize with first rule visible
    if (rules.length > 0) {
      this.state.visibleRuleIds = [rules[0].id];
    }

    this.setupEventListeners();
    this.evaluateRules(); // Initial evaluation
    this.render();
  }

  private setupEventListeners(): void {
    // Listen to both input and keyup events for real-time updates
    this.passwordInput.addEventListener("input", (e) => {
      const target = e.target as HTMLInputElement;
      this.updatePassword(target.value);
    });
    
    this.passwordInput.addEventListener("keyup", (e) => {
      const target = e.target as HTMLInputElement;
      this.updatePassword(target.value);
    });
    
    // Also listen to paste events
    this.passwordInput.addEventListener("paste", (e) => {
      setTimeout(() => {
        const target = e.target as HTMLInputElement;
        this.updatePassword(target.value);
      }, 0);
    });
  }

  private updatePassword(password: string): void {
    this.state.password = password;
    this.evaluateRules();
    this.unlockNextRuleIfNeeded();
    this.render();
  }

  private evaluateRules(): void {
    const context: GameContext = {
      now: new Date(),
      allRules: rules,
      visibleRuleIds: this.state.visibleRuleIds
    };

    this.state.ruleResults.clear();
    
    for (const ruleId of this.state.visibleRuleIds) {
      const rule = rules.find((r: Rule) => r.id === ruleId);
      if (rule) {
        const result = rule.validate(this.state.password, context);
        this.state.ruleResults.set(ruleId, result);
      }
    }
  }

  private unlockNextRuleIfNeeded(): void {
    // Check if all visible rules are passing
    const allVisible = this.state.visibleRuleIds.every(id => 
      this.state.ruleResults.get(id)?.passed || false
    );

    // Only unlock next rule if we have a password and all current rules pass
    if (allVisible && this.state.password.length > 0 && this.state.visibleRuleIds.length < rules.length) {
      const nextRuleIndex = this.state.visibleRuleIds.length;
      const nextRule = rules[nextRuleIndex];
      if (nextRule && !this.state.visibleRuleIds.includes(nextRule.id)) {
        this.state.visibleRuleIds.push(nextRule.id);
      }
    }
  }

  private calculateStrength(): number {
    const passedCount = Array.from(this.state.ruleResults.values())
      .filter(result => result.passed).length;
    return Math.round((passedCount / rules.length) * 100);
  }

  private render(): void {
    this.renderStatus();
    this.renderStrengthBar();
    this.renderRules();
  }

  private renderStatus(): void {
    const passedCount = Array.from(this.state.ruleResults.values())
      .filter(result => result.passed).length;
    const totalVisible = this.state.visibleRuleIds.length;
    
    this.statusSummary.textContent = `${passedCount} of ${totalVisible} rules satisfied`;
  }

  private renderStrengthBar(): void {
    const strength = this.calculateStrength();
    this.strengthBar.style.width = `${strength}%`;
    
    // Update color based on strength
    if (strength < 30) {
      this.strengthBar.style.backgroundColor = "#ef4444";
    } else if (strength < 70) {
      this.strengthBar.style.backgroundColor = "#f59e0b";
    } else {
      this.strengthBar.style.backgroundColor = "#10b981";
    }
  }

  private renderRules(): void {
    this.rulesContainer.innerHTML = "";
    
    for (const ruleId of this.state.visibleRuleIds) {
      const rule = rules.find((r: Rule) => r.id === ruleId);
      const result = this.state.ruleResults.get(ruleId);
      
      if (rule) {
        const ruleCard = this.createRuleCard(rule, result);
        this.rulesContainer.appendChild(ruleCard);
      }
    }
  }

  private createRuleCard(rule: Rule, result?: RuleResult): HTMLElement {
    const card = document.createElement("div");
    card.className = `rule-card ${result?.passed ? "passed" : "failed"}`;
    card.setAttribute("data-rule-id", rule.id);

    const indicator = document.createElement("div");
    indicator.className = "rule-indicator";
    indicator.textContent = result?.passed ? "✓" : "✗";

    const content = document.createElement("div");
    content.className = "rule-content";

    const title = document.createElement("h3");
    title.className = "rule-title";
    title.textContent = rule.title;

    const description = document.createElement("p");
    description.className = "rule-description";
    description.textContent = rule.description;

    content.appendChild(title);
    content.appendChild(description);

    if (result?.message) {
      const message = document.createElement("p");
      message.className = "rule-message";
      message.textContent = result.message;
      content.appendChild(message);
    }

    card.appendChild(indicator);
    card.appendChild(content);

    return card;
  }
}

// Initialize the game when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  new PasswordGame();
});