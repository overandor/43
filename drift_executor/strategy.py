class DriftAlphaStrategy:
    def __init__(self, threshold=0.01):
        self.threshold = threshold

    def generate_signal(self, current_price, moving_average):
        """
        A simple mean-reversion alpha generation strategy.
        If price diverges significantly from the moving average, it generates a trade signal.
        """
        if current_price == 0 or moving_average == 0:
            return 0 # No signal

        divergence = (current_price - moving_average) / moving_average

        if divergence > self.threshold:
            return -1 # Sell (short)
        elif divergence < -self.threshold:
            return 1 # Buy (long)
        else:
            return 0 # Hold
