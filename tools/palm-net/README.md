# The network that names the lines of the palm (palm-net.js)

`gen.py` draws invented palms (creases, skin, light, background) with the answer beside them; `mk.py A B` writes a part of them, `train.py 7` trains (16,000 palms, 236 thousand weights, about 40 minutes on two processor cores), `exp.py` writes `palm-net.js`. No photo of anybody is used for training or kept here.

Checked on 14 real palms of several people whose lines were marked by eye (2 Jan 2027). A line counts as right when more than 85 % of it lies on the marked line and more than 85 % of the marked line is found:

| | before | with the network |
|---|---|---|
| heart | 10 of 14 | 12 of 14 |
| head | 0 of 14 | 12 of 14 |
| life | 8 of 11 | 10 of 11 |

This is about finding the lines. It says nothing about whether palmistry foretells anything.
