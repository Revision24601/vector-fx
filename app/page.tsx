import Link from "next/link";
import { ChevronRight } from "lucide-react";
import CardFan from "@/components/home/CardFan";
import { tools } from "@/lib/tools";

export default function HomePage() {
  return (
    <>
      <div className="items-center gap-8 md:flex">
        <div className="flex-1">
          <h1 className="max-w-xl text-3xl font-light leading-tight tracking-tight text-text-primary sm:text-4xl">
            Pay abroad without losing money on conversion
          </h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-text-secondary">
            A terminal offers to charge you in your own currency. Check here before you tap.
          </p>
        </div>
        <CardFan />
      </div>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {tools.map(({ href, name, question, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex h-full items-center gap-4 rounded-md border border-border-default bg-bg-secondary p-4 transition-colors duration-150 hover:bg-bg-hover sm:p-5"
            >
              <Icon className="h-5 w-5 shrink-0 text-accent-blue" aria-hidden />
              <span className="flex-1">
                <span className="block text-base text-text-primary">{name}</span>
                <span className="mt-1 block text-sm leading-relaxed text-text-secondary">
                  {question}
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-text-secondary" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
