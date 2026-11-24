// Load the real design tokens so component styles resolve every --fin-* value.
// Without this, an unknown custom property makes the whole declaration invalid
// at computed-value time and tests silently measure browser defaults.
import '../src/styles/tokens.scss';
