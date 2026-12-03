---
title: "The way I am understanding Docker"
description: "I have started internalizing Docker and all its marvels. While I agree that I am embarrassingly late in the party, it is to be noted that academia has little adoption of Docker. I…"
date: 2021-12-23
section: math-and-tech
tags: []
draft: true
---
I have started internalizing Docker and all its marvels. While I agree that I am embarrassingly late in the party, it is to be noted that academia has little adoption of Docker. I think it is time to put focus on that. Here is an excellent article which details how academia is missing some important tooling which has huge implications in research.

So how I am perceiving Docker? The definitions I found by googling was too much dev-centric. The conventional definitions lies along the course of "...a unit of software" or "a container package with layered architectures". Needless to say, these sort of definitions can be intimidating to someone who is from scientific computing.

Docker can be demystified as following: it enables you to write codes with arbitrary dependencies without worrying about if it will be running on someone else's machine. I experienced this problem myself couple of years ago. I used to work for a Telco and did some really useful automation/tooling. However, none could bother less. The reason is, to run those tools the users needed to install couple of dependencies. None liked that. Many could not even install those dependencies. I was really frustrated at that point of time because of not getting any appreciation over my hard work and innovation. But after years, I understood that ensuring reproduciblity of the innovation is almost equally important as the innovation itself. Even in the MVP stage. Otherwise, it will be like inventing Polio vaccine that only works on the spherical human beings who live in the vacuum.

Back to the point. Docker contains all the dependencies that are required to run your code. So does virtual environment. However, Docker provides much higher level of abstraction. While a virtual environment takes care of all the dependencies of a project, it is still stuck with the host OS. But Docker can wrap up (in Docker lingo: containerize) an entire OS. So no matter how exotic the host OS is,
