'use strict';

window.QuizEnglish = (() => {
  const t = String.raw;
  const question = (prompt, options, answer) => ({ prompt, options, answer });

  return {
    '01-0': question(
      t`Three stores have return rates of \(2\%\), \(4\%\), and \(8\%\), with \(50\), \(50\), and \(100\) orders, respectively. What percentage of all orders were returned?`,
      [t`\(4.00\%\)`, t`\(4.67\%\)`, t`\(5.50\%\)`, t`\(7.00\%\)`],
      t`\(5.50\%\). There were \(1+2+8=11\) returns among \(200\) orders, so the pooled return rate is \(\frac{11}{200}\).`,
    ),
    '01-2': question(
      t`The first and third quartiles are \(Q_1=12\) and \(Q_3=20\). Under the \(1.5\,\mathrm{IQR}\) boxplot rule, which observation is flagged as an outlier?`,
      [t`\(0\)`, t`\(20\)`, t`\(32\)`, t`\(33\)`],
      t`\(33\). The interquartile range is \(8\), so the fences are \(0\) and \(32\). The rule flags observations strictly outside the fences.`,
    ),
    '01-4': question(
      t`Two regions have density curves of area \(1\). Region A's curve is narrower and more peaked than Region B's. Which conclusion is supported by the graph?`,
      ['Region A has a larger sample.', 'Region A has a more concentrated distribution.',
        'Region A must have a higher mean.', 'Every observation in Region B is larger.'],
      t`Region A has a more concentrated distribution. With both curves normalized to area \(1\), their widths show spread. Height alone does not reveal sample size.`,
    ),
    '02-1': question(
      t`Suppose \(P(A)=0.35\), \(P(B)=0.45\), and \(P(A\cup B)=0.65\). What is the probability that exactly one of the two events occurs?`,
      [t`\(0.15\)`, t`\(0.50\)`, t`\(0.65\)`, t`\(0.80\)`],
      t`\(0.50\). The intersection has probability \(0.35+0.45-0.65=0.15\). Subtract it from the union to count only outcomes where one event occurs.`,
    ),
    '02-2': question(
      t`Of all passengers, \(40\%\) buy student tickets. Among student-ticket holders, \(30\%\) carry luggage. Among other passengers, \(50\%\) carry luggage. Given that a passenger carries luggage, what is the probability they bought a student ticket?`,
      [t`\(0.120\)`, t`\(0.300\)`, t`\(0.420\)`, t`Approximately \(0.286\)`],
      t`About \(0.286\). Student-ticket holders with luggage account for \(0.40(0.30)=0.12\) of passengers, and all passengers with luggage account for \(0.12+0.60(0.50)=0.42\). Divide \(0.12\) by \(0.42\).`,
    ),
    '02-3': question(
      t`An order is randomly selected. Let \(A\) be the event that it was placed on Monday and \(B\) the event that it was placed on Tuesday. Both have positive probabilities. How are the events related?`,
      ['They are mutually exclusive and dependent.', 'They are exhaustive and can occur together.',
        'They are mutually exclusive and independent.', 'They are independent, and we cannot tell whether they are mutually exclusive.'],
      t`They are mutually exclusive and dependent. An order cannot be placed on both days, so \(P(A\cap B)=0\) even though \(P(A)P(B)>0\).`,
    ),
    '03-0': question(
      t`An integer-valued random variable \(X\) has CDF values \(F(2)=0.50\) and \(F(3)=0.80\). What is \(P(X=3)\)?`,
      [t`\(0.20\)`, t`\(0.30\)`, t`\(0.50\)`, t`\(0.80\)`],
      t`\(0.30\). For integer-valued \(X\), the jump from \(F(2)\) to \(F(3)\) captures exactly the probability at \(3\).`,
    ),
    '03-3': question(
      t`Suppose \(E(X)=4\) and \(\operatorname{Var}(X)=9\). What are the mean and standard deviation of \(Y=10-2X\), respectively?`,
      [t`\(2\) and \(36\)`, t`\(18\) and \(6\)`, t`\(2\) and \(6\)`, t`\(-8\) and \(-6\)`],
      t`\(2\) and \(6\). Apply the transformation to the mean, \(10-2(4)=2\), and multiply the original standard deviation by the absolute scale factor, \(|-2|\sqrt9=6\).`,
    ),
    '03-4': question(
      t`A student independently guesses on four true-or-false questions, with each answer equally likely. What is the probability of getting at least one question right?`,
      [t`\(\frac1{16}\)`, t`\(\frac{15}{16}\)`, t`\(\frac12\)`, t`\(\frac14\)`],
      t`\(\frac{15}{16}\). The only outcome to exclude is getting all four wrong, which has probability \(\left(\frac12\right)^4\).`,
    ),
    '04-0': question(
      t`\(X\) is uniformly distributed on \([0,0.25]\). Which statement about the density \(f(0.1)\) and the probability \(P(X=0.1)\) is correct?`,
      [t`Both equal \(0.1\).`, t`Both equal \(4\).`, t`Both equal \(0\).`, t`The density equals \(4\), and the point probability equals \(0\).`],
      t`\(f(0.1)=4\) and \(P(X=0.1)=0\). The uniform density height is \(\frac{1}{0.25}\), and a single point has zero width, hence zero area.`,
    ),
    '04-2': question(
      t`Scores \(X\) are normally distributed with mean \(75\) and standard deviation \(5\). Given \(\Phi(1)\approx0.8413\), what is \(P(X>80)\)?`,
      [t`\(0.5000\)`, t`\(0.8413\)`, t`\(0.1587\)`, t`\(0.3413\)`],
      t`\(0.1587\). The score \(80\) standardizes to \(z=1\). The upper-tail probability is \(1-\Phi(1)\).`,
    ),
    '04-3': question(
      t`A component's lifetime is approximately normal, with mean \(120\) hours and standard deviation \(15\) hours. If \(\Phi(-1.282)\approx0.10\), what is the approximate \(10\)th percentile of lifetime in hours?`,
      [t`\(139.2\)`, t`\(100.8\)`, t`\(105.0\)`, t`\(118.7\)`],
      t`\(100.8\) hours. The lower-tail area of \(0.10\) has \(z\approx-1.282\), so the original-scale value is \(120+15(-1.282)\).`,
    ),
    '05-0': question(
      t`The joint probabilities in the \(X=1\) group are \(P(X=1,Y=0)=0.12\) and \(P(X=1,Y=1)=0.28\). What is \(E(Y\mid X=1)\)?`,
      [t`\(0.28\)`, t`\(0.40\)`, t`\(0.70\)`, t`\(0.30\)`],
      t`\(0.70\). Since \(Y\) is an indicator in the group, its conditional mean is the conditional success probability \(\frac{0.28}{0.12+0.28}\).`,
    ),
    '05-1': question(
      t`A portfolio holds \(75\%\) in asset A and \(25\%\) in asset B. Their returns have standard deviations of \(8\) and \(4\) percentage points, and correlation \(-0.5\). What is the portfolio return's standard deviation?`,
      [t`\(\sqrt{31}\) percentage points`, t`\(\sqrt{37}\) percentage points`, t`\(7\) percentage points`, t`\(31\) percentage points`],
      t`\(\sqrt{31}\) percentage points. The covariance is \(-0.5(8)(4)=-16\). Including the cross term gives variance \(0.75^2(64)+0.25^2(16)+2(0.75)(0.25)(-16)=31\).`,
    ),
    '05-2': question(
      t`Suppose \(\operatorname{Cov}(X,Y)=0\) and both variables have positive standard deviations. What follows?`,
      [t`\(X\) and \(Y\) must be independent.`, t`\(X\) and \(Y\) must be mutually exclusive.`,
        t`\(Y\) must be a constant multiple of \(X\).`, t`The linear correlation is zero, but dependence is possible.`],
      t`The correlation is zero, but dependence is possible. For example, if \(X\) is uniform on \([-1,1]\), then \(Y=X^2\) has zero covariance with \(X\), even though \(X\) determines \(Y\).`,
    ),
    '06-0': question(
      t`The fitted line is \(\hat y=12+4x\), where \(x\) is measured in years. You instead measure the predictor in months, setting \(m=12x\). What is the slope on \(m\)?`,
      [t`\(48\)`, t`\(4\)`, t`\(\frac13\)`, t`\(\frac1{12}\)`],
      t`\(\frac13\). Substitute \(x=\frac m{12}\) to get \(\hat y=12+\frac4{12}m\).`,
    ),
    '06-2': question(
      t`In a simple regression with an intercept, the sample correlation is \(r=-0.6\), and both \(x\) and \(y\) vary. Which statement is correct?`,
      [t`\(R^2=-0.36\), and the slope is positive.`, t`\(R^2=0.60\), and the slope is negative.`,
        t`\(R^2=0.36\), and the slope is positive.`, t`\(R^2=0.36\), and the slope is negative.`],
      t`\(R^2=0.36\), and the slope is negative. The fit measure is \(r^2\), and the slope \(r\frac{s_y}{s_x}\) has the same sign as \(r\).`,
    ),
    '07-0': question(
      t`In the model \(\ln(y)=a+0.40\ln(x)\), \(x\) rises by \(1\%\). By approximately how much does the predicted \(y\) rise?`,
      [t`\(40\) units of \(y\)`, t`\(0.40\) percentage points`, t`\(4\%\)`, t`\(0.40\%\)`],
      t`\(0.40\%\). The log–log slope is an elasticity, so multiply the percentage change in \(x\) by \(0.40\).`,
    ),
    '07-2': question(
      t`The long-regression coefficient on \(x_2\) is \(4\). In the auxiliary regression of \(x_2\) on \(x_1\), the slope is \(-0.5\). The short-regression coefficient on \(x_1\) is \(3\). What is its long-regression coefficient?`,
      [t`\(1\)`, t`\(3\)`, t`\(5\)`, t`\(-2\)`],
      t`\(5\). The short coefficient minus the long coefficient is \(4(-0.5)=-2\), so the long coefficient is \(3-(-2)=5\).`,
    ),
    '07-3': question(
      t`Suppose \(\hat y=5+3D+2x-Dx\). What is the slope for the \(D=1\) group, and at \(x=4\), what is the predicted difference for \(D=1\) minus \(D=0\)?`,
      [t`\(2\) and \(3\)`, t`\(1\) and \(-1\)`, t`\(1\) and \(3\)`, t`\(-1\) and \(0\)`],
      t`\(1\) and \(-1\). Setting \(D=1\) gives \(\hat y=8+x\), and the fitted difference between groups is \(3-x=-1\) at \(x=4\).`,
    ),
    '08-0': question(
      t`The population standard deviation is \(24\). As the sample size increases from \(36\) to \(144\), how does the sampling standard deviation of the sample mean change?`,
      [t`It decreases from \(24\) to \(12\).`, t`It decreases from \(4\) to \(2\).`,
        t`It decreases from \(4\) to \(1\).`, t`It stays at \(24\).`],
      t`It decreases from \(4\) to \(2\). The sampling standard deviation is \(\frac{24}{\sqrt n}\), while the population standard deviation remains \(24\).`,
    ),
    '08-2': question(
      t`You run \(5{,}000\) simulations. In each run, you draw \(50\) people from the same population and compute their mean. Which \(5{,}000\) values would you plot to show the estimator's sampling distribution?`,
      [t`The \(50\) individual observations from each sample.`, t`The population's \(5{,}000\) parameter values.`,
        'The largest observation from each sample.', 'One sample mean from each simulation run.'],
      t`One sample mean from each run. Each sample contributes one realization of the estimator \(\bar X\).`,
    ),
    '09-0': question(
      t`A sample has \(n=36\) and \(s=12\). Which inputs should you use for a two-sided \(99\%\) confidence interval for the population mean?`,
      [t`\(\mathrm{df}=36\), upper-tail area \(0.01\), \(\mathrm{SE}=12\).`,
        t`\(\mathrm{df}=35\), upper-tail area \(0.005\), \(\mathrm{SE}=2\).`,
        t`\(\mathrm{df}=34\), upper-tail area \(0.005\), \(\mathrm{SE}=2\).`,
        t`\(\mathrm{df}=35\), upper-tail area \(0.01\), \(\mathrm{SE}=\frac13\).`],
      t`\(\mathrm{df}=35\), upper-tail area \(0.005\), and \(\mathrm{SE}=2\). Use \(n-1\), split the \(0.01\) outside area between two tails, and compute \(\frac{s}{\sqrt n}=\frac{12}{6}\).`,
    ),
    '09-2': question(
      t`The population standard deviation is known to be \(\sigma=12\). What is the minimum sample size for a \(95\%\) confidence interval for the mean with margin of error no greater than \(3\)?`,
      [t`\(61\)`, t`\(62\)`, t`\(16\)`, t`\(64\)`],
      t`\(62\). The margin requirement gives \(n\ge\left(\frac{1.96\cdot12}{3}\right)^2=61.4656\). Round up to keep the margin within \(3\).`,
    ),
    '10-0': question(
      t`A sample of \(100\) trials contains \(60\) successes. For a test of \(H_0:p=0.50\), what is the one-proportion \(z\) statistic?`,
      [t`\(2.00\)`, t`Approximately \(2.04\)`, t`\(1.00\)`, t`\(0.10\)`],
      t`\(2.00\). The null standard error uses \(p_0=0.50\), giving \(\sqrt{\frac{0.5(0.5)}{100}}=0.05\), so \(z=\frac{0.60-0.50}{0.05}\).`,
    ),
    '10-1': question(
      t`A two-sided hypothesis test gives a \(p\)-value of \(0.032\). Which statement is correct?`,
      [t`Reject at both the \(1\%\) and \(5\%\) levels.`, t`Reject at \(1\%\) but not at \(5\%\).`,
        t`Reject at \(5\%\) but not at \(1\%\).`, t`The probability that the null is true is \(3.2\%\).`],
      t`Reject at \(5\%\) but not at \(1\%\), because \(0.01<0.032<0.05\).`,
    ),
    '10-3': question(
      t`A test of a population proportion uses \(H_0:p=0.40\). To calculate the probability of a Type II error when the true proportion is \(p_1=0.43\), at which step do you use \(p_1=0.43\)?`,
      ['Choosing the significance level.', 'Finding the boundaries of the non-rejection region.',
        t`Computing a \(p\)-value under the null hypothesis.`, 'Finding the probability of falling in the non-rejection region under the true sampling distribution.'],
      t`Use \(p_1=0.43\) to find the probability of falling in the non-rejection region. The null distribution sets the region's boundaries, and the true alternative distribution gives the probability inside them.`,
    ),
  };
})();
